-- ============================================================================
-- COMPLETE 3-TIER SETUP - FIXED VERSION (Type Casting)
-- ============================================================================
-- This script does:
--   1. Fix login issues (trigger for auto-setup)
--   2. Add admin role
--   3. Create admin-workspace assignments
--   4. Update all RLS policies
--   5. Fix existing broken users
-- ============================================================================

-- ============================================================================
-- PART 1: ADD ADMIN ROLE TO ENUM
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum 
    WHERE enumlabel = 'admin' 
    AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')
  ) THEN
    ALTER TYPE user_role ADD VALUE 'admin';
    RAISE NOTICE '✅ Added admin role';
  ELSE
    RAISE NOTICE '⚠️  admin role already exists';
  END IF;
END $$;

-- ============================================================================
-- PART 2: CREATE ADMIN-WORKSPACE ASSIGNMENTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.admin_workspace_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  assigned_by UUID NOT NULL REFERENCES public.users(id),
  notes TEXT,
  UNIQUE(admin_user_id, workspace_id)
);

CREATE INDEX IF NOT EXISTS idx_admin_assignments_admin 
  ON public.admin_workspace_assignments(admin_user_id);
  
CREATE INDEX IF NOT EXISTS idx_admin_assignments_workspace 
  ON public.admin_workspace_assignments(workspace_id);

-- ============================================================================
-- PART 3: RLS FOR ADMIN_WORKSPACE_ASSIGNMENTS
-- ============================================================================

ALTER TABLE public.admin_workspace_assignments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "super_admin_manage_assignments" ON public.admin_workspace_assignments;
DROP POLICY IF EXISTS "admin_view_own_assignments" ON public.admin_workspace_assignments;

CREATE POLICY "super_admin_manage_assignments"
ON public.admin_workspace_assignments
FOR ALL TO authenticated
USING (public.is_user_super_admin() = true)
WITH CHECK (public.is_user_super_admin() = true);

CREATE POLICY "admin_view_own_assignments"
ON public.admin_workspace_assignments
FOR SELECT TO authenticated
USING (admin_user_id = auth.uid());

-- ============================================================================
-- PART 4: UPDATE WORKSPACES RLS (ADMIN ACCESS)
-- ============================================================================

DROP POLICY IF EXISTS "admin_view_assigned_workspaces" ON public.workspaces;
DROP POLICY IF EXISTS "admin_update_assigned_workspaces" ON public.workspaces;

CREATE POLICY "admin_view_assigned_workspaces"
ON public.workspaces
FOR SELECT TO authenticated
USING (
  id IN (
    SELECT workspace_id 
    FROM public.admin_workspace_assignments 
    WHERE admin_user_id = auth.uid()
  )
);

CREATE POLICY "admin_update_assigned_workspaces"
ON public.workspaces
FOR UPDATE TO authenticated
USING (
  id IN (
    SELECT workspace_id 
    FROM public.admin_workspace_assignments 
    WHERE admin_user_id = auth.uid()
  )
)
WITH CHECK (
  id IN (
    SELECT workspace_id 
    FROM public.admin_workspace_assignments 
    WHERE admin_user_id = auth.uid()
  )
);

-- ============================================================================
-- PART 5: UPDATE USERS RLS (ADMIN ACCESS)
-- ============================================================================

DROP POLICY IF EXISTS "admin_view_assigned_workspace_users" ON public.users;

CREATE POLICY "admin_view_assigned_workspace_users"
ON public.users
FOR SELECT TO authenticated
USING (
  workspace_id IN (
    SELECT workspace_id 
    FROM public.admin_workspace_assignments 
    WHERE admin_user_id = auth.uid()
  )
);

-- ============================================================================
-- PART 6: HELPER FUNCTIONS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_user_admin()
RETURNS BOOLEAN
LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.get_admin_assigned_workspaces()
RETURNS TABLE (workspace_id UUID, workspace_name TEXT, assigned_at TIMESTAMPTZ)
LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE
AS $$
  SELECT w.id, w.name, awa.assigned_at
  FROM public.admin_workspace_assignments awa
  JOIN public.workspaces w ON awa.workspace_id = w.id
  WHERE awa.admin_user_id = auth.uid()
  ORDER BY awa.assigned_at DESC;
$$;

-- ============================================================================
-- PART 7: CREATE/UPDATE TRIGGER FOR AUTO-SETUP
-- ============================================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_workspace_id UUID;
  v_user_name TEXT;
  v_user_role user_role;
BEGIN
  v_user_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    split_part(NEW.email, '@', 1)
  );
  
  -- Determine role and cast to user_role type
  v_user_role := CASE 
    WHEN COALESCE(NEW.raw_user_meta_data->>'role', '') = 'admin' THEN 'admin'::user_role
    WHEN NEW.email = 'fanerlink@gmail.com' THEN 'super_admin'::user_role
    ELSE 'client'::user_role
  END;

  INSERT INTO public.users (id, email, full_name, role, workspace_id)
  VALUES (NEW.id, NEW.email, v_user_name, v_user_role, NULL)
  ON CONFLICT (id) DO NOTHING;

  -- Only create workspace for clients (not for admins or super_admins)
  IF v_user_role = 'client'::user_role THEN
    INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
    VALUES (
      COALESCE(NEW.raw_user_meta_data->>'workspace_name', v_user_name || '''s Workspace'),
      NEW.id, 'trial', 'starter'
    )
    ON CONFLICT DO NOTHING
    RETURNING id INTO v_workspace_id;

    IF v_workspace_id IS NULL THEN
      SELECT id INTO v_workspace_id FROM public.workspaces WHERE owner_user_id = NEW.id LIMIT 1;
    END IF;

    UPDATE public.users SET workspace_id = v_workspace_id WHERE id = NEW.id;
  END IF;

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- PART 8: FIX EXISTING BROKEN USERS
-- ============================================================================

DO $$
DECLARE
  v_user RECORD;
  v_workspace_id UUID;
  v_fixed INTEGER := 0;
  v_user_name TEXT;
  v_user_role user_role;
BEGIN
  RAISE NOTICE '======================================';
  RAISE NOTICE 'Fixing existing users...';
  RAISE NOTICE '======================================';

  FOR v_user IN 
    SELECT au.id, au.email, au.raw_user_meta_data->>'full_name' as full_name
    FROM auth.users au
    LEFT JOIN public.users pu ON au.id = pu.id
    WHERE au.email NOT LIKE '%@supabase%'
    AND (pu.id IS NULL OR pu.workspace_id IS NULL)
  LOOP
    RAISE NOTICE 'Fixing: %', v_user.email;
    
    v_user_name := COALESCE(v_user.full_name, split_part(v_user.email, '@', 1));
    
    -- Determine role with proper casting
    v_user_role := CASE 
      WHEN v_user.email = 'fanerlink@gmail.com' THEN 'super_admin'::user_role
      ELSE 'client'::user_role
    END;
    
    INSERT INTO public.users (id, email, full_name, role, workspace_id)
    VALUES (v_user.id, v_user.email, v_user_name, v_user_role, NULL)
    ON CONFLICT (id) DO UPDATE
    SET full_name = COALESCE(EXCLUDED.full_name, public.users.full_name);

    -- Only create workspace for clients
    IF v_user_role = 'client'::user_role THEN
      SELECT id INTO v_workspace_id FROM public.workspaces WHERE owner_user_id = v_user.id;

      IF v_workspace_id IS NULL THEN
        INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
        VALUES (v_user_name || '''s Workspace', v_user.id, 'trial', 'starter')
        RETURNING id INTO v_workspace_id;
      END IF;

      UPDATE public.users SET workspace_id = v_workspace_id WHERE id = v_user.id;
    END IF;
    
    v_fixed := v_fixed + 1;
    RAISE NOTICE '  ✅ Fixed!';
  END LOOP;

  RAISE NOTICE '';
  RAISE NOTICE '======================================';
  RAISE NOTICE '🎉 COMPLETE!';
  RAISE NOTICE 'Trigger: ✅ Installed';
  RAISE NOTICE 'Admin role: ✅ Added';
  RAISE NOTICE 'Users fixed: %', v_fixed;
  RAISE NOTICE '======================================';
END $$;

-- ============================================================================
-- VERIFICATION
-- ============================================================================

SELECT '=== ROLES AVAILABLE ===' as info;
SELECT enumlabel as role FROM pg_enum 
WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')
ORDER BY enumlabel;

SELECT '' as spacer;
SELECT '=== ALL USERS STATUS ===' as info;
SELECT 
  au.email,
  pu.role,
  w.name as workspace,
  CASE 
    WHEN pu.role = 'super_admin' THEN '✅ OK (Super Admin)'
    WHEN pu.role = 'admin' THEN '✅ OK (Admin)'
    WHEN pu.workspace_id IS NOT NULL THEN '✅ OK (Client)'
    ELSE '❌ BROKEN'
  END as status
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
LEFT JOIN public.workspaces w ON pu.workspace_id = w.id
WHERE au.email NOT LIKE '%@supabase%'
ORDER BY au.created_at DESC;

