-- ============================================================================
-- MIGRATION 006: ADD ADMIN ROLE + 3-TIER SYSTEM
-- ============================================================================
-- This adds a middle-tier "admin" role between super_admin and client
-- ============================================================================

-- ============================================================================
-- PART 1: UPDATE USER ROLE ENUM
-- ============================================================================

-- Check if 'admin' value already exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum 
    WHERE enumlabel = 'admin' 
    AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')
  ) THEN
    ALTER TYPE user_role ADD VALUE 'admin';
    RAISE NOTICE '✅ Added admin role to user_role enum';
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
  
  -- Unique constraint: admin can't be assigned same workspace twice
  UNIQUE(admin_user_id, workspace_id),
  
  -- Check constraint: admin_user_id must have role 'admin'
  CONSTRAINT admin_user_must_be_admin CHECK (
    (SELECT role FROM public.users WHERE id = admin_user_id) = 'admin'
  )
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_admin_assignments_admin 
  ON public.admin_workspace_assignments(admin_user_id);
  
CREATE INDEX IF NOT EXISTS idx_admin_assignments_workspace 
  ON public.admin_workspace_assignments(workspace_id);

COMMENT ON TABLE public.admin_workspace_assignments IS 
  'Maps admin users to workspaces they can manage';

-- ============================================================================
-- PART 3: RLS POLICIES FOR ADMIN_WORKSPACE_ASSIGNMENTS
-- ============================================================================

ALTER TABLE public.admin_workspace_assignments ENABLE ROW LEVEL SECURITY;

-- Super admin can manage all assignments
CREATE POLICY "super_admin_manage_assignments"
ON public.admin_workspace_assignments
FOR ALL
TO authenticated
USING (public.is_user_super_admin() = true)
WITH CHECK (public.is_user_super_admin() = true);

-- Admins can view their own assignments
CREATE POLICY "admin_view_own_assignments"
ON public.admin_workspace_assignments
FOR SELECT
TO authenticated
USING (admin_user_id = auth.uid());

-- ============================================================================
-- PART 4: UPDATE RLS POLICIES FOR WORKSPACES (ADMIN ACCESS)
-- ============================================================================

-- Admin can view assigned workspaces
CREATE POLICY "admin_view_assigned_workspaces"
ON public.workspaces
FOR SELECT
TO authenticated
USING (
  id IN (
    SELECT workspace_id 
    FROM public.admin_workspace_assignments 
    WHERE admin_user_id = auth.uid()
  )
);

-- Admin can update assigned workspaces (limited)
CREATE POLICY "admin_update_assigned_workspaces"
ON public.workspaces
FOR UPDATE
TO authenticated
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
-- PART 5: UPDATE RLS POLICIES FOR USERS (ADMIN ACCESS)
-- ============================================================================

-- Admin can view users in assigned workspaces
CREATE POLICY "admin_view_assigned_workspace_users"
ON public.users
FOR SELECT
TO authenticated
USING (
  workspace_id IN (
    SELECT workspace_id 
    FROM public.admin_workspace_assignments 
    WHERE admin_user_id = auth.uid()
  )
);

-- ============================================================================
-- PART 6: HELPER FUNCTIONS FOR ADMIN ROLE
-- ============================================================================

-- Check if current user is admin
CREATE OR REPLACE FUNCTION public.is_user_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Get workspaces assigned to current admin
CREATE OR REPLACE FUNCTION public.get_admin_assigned_workspaces()
RETURNS TABLE (workspace_id UUID, workspace_name TEXT, assigned_at TIMESTAMPTZ)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT 
    w.id as workspace_id,
    w.name as workspace_name,
    awa.assigned_at
  FROM public.admin_workspace_assignments awa
  JOIN public.workspaces w ON awa.workspace_id = w.id
  WHERE awa.admin_user_id = auth.uid()
  ORDER BY awa.assigned_at DESC;
$$;

-- Check if admin has access to specific workspace
CREATE OR REPLACE FUNCTION public.admin_has_workspace_access(p_workspace_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_workspace_assignments
    WHERE admin_user_id = auth.uid() 
    AND workspace_id = p_workspace_id
  );
$$;

-- ============================================================================
-- PART 7: UPDATE TRIGGER TO SUPPORT ADMIN ROLE
-- ============================================================================

-- Update handle_new_user function to support admin
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_workspace_id UUID;
  v_user_name TEXT;
  v_user_role TEXT;
BEGIN
  v_user_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    split_part(NEW.email, '@', 1)
  );
  
  -- Determine role from metadata or default to client
  v_user_role := COALESCE(
    NEW.raw_user_meta_data->>'role',
    CASE 
      WHEN NEW.email = 'fanerlink@gmail.com' THEN 'super_admin'
      ELSE 'client'
    END
  );

  -- Create user
  INSERT INTO public.users (id, email, full_name, role, workspace_id)
  VALUES (NEW.id, NEW.email, v_user_name, v_user_role, NULL)
  ON CONFLICT (id) DO NOTHING;

  -- Only create workspace for clients (not for admins or super_admins)
  IF v_user_role = 'client' THEN
    INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
    VALUES (
      COALESCE(NEW.raw_user_meta_data->>'workspace_name', v_user_name || '''s Workspace'),
      NEW.id,
      'trial',
      'starter'
    )
    ON CONFLICT DO NOTHING
    RETURNING id INTO v_workspace_id;

    IF v_workspace_id IS NULL THEN
      SELECT id INTO v_workspace_id
      FROM public.workspaces
      WHERE owner_user_id = NEW.id
      LIMIT 1;
    END IF;

    UPDATE public.users SET workspace_id = v_workspace_id WHERE id = NEW.id;
  END IF;

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RETURN NEW;
END;
$$;

-- ============================================================================
-- VERIFICATION
-- ============================================================================

SELECT '========================================' as result;
SELECT '✅ MIGRATION 006 COMPLETE!' as result;
SELECT '========================================' as result;

-- Show roles
SELECT 'Available roles:' as info;
SELECT enumlabel as role FROM pg_enum 
WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')
ORDER BY enumlabel;

-- Show new table
SELECT '' as spacer;
SELECT 'New table created:' as info;
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'admin_workspace_assignments';

-- Show new functions
SELECT '' as spacer;
SELECT 'New functions created:' as info;
SELECT proname as function_name FROM pg_proc 
WHERE proname IN ('is_user_admin', 'get_admin_assigned_workspaces', 'admin_has_workspace_access')
ORDER BY proname;

SELECT '========================================' as result;

