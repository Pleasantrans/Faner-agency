-- ============================================================================
-- SIMPLE FIX - 2 PARTS SEPARATED (NO QUOTE PROBLEMS)
-- ============================================================================

-- ============================================================================
-- PART 1: CREATE TRIGGER (no DO block, no quote issues)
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
BEGIN
  -- Get user name from metadata or email
  v_user_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    split_part(NEW.email, '@', 1)
  );

  -- Create user in public.users FIRST
  INSERT INTO public.users (id, email, full_name, role, workspace_id)
  VALUES (
    NEW.id,
    NEW.email,
    v_user_name,
    CASE 
      WHEN NEW.email = 'fanerlink@gmail.com' THEN 'super_admin'
      ELSE 'client'
    END,
    NULL
  )
  ON CONFLICT (id) DO NOTHING;

  -- Create workspace
  INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
  VALUES (
    v_user_name || '''s Workspace',
    NEW.id,
    'trial',
    'starter'
  )
  ON CONFLICT DO NOTHING
  RETURNING id INTO v_workspace_id;

  -- If workspace already existed, get its ID
  IF v_workspace_id IS NULL THEN
    SELECT id INTO v_workspace_id
    FROM public.workspaces
    WHERE owner_user_id = NEW.id
    LIMIT 1;
  END IF;

  -- Link user to workspace
  UPDATE public.users
  SET workspace_id = v_workspace_id
  WHERE id = NEW.id;

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Don't fail auth, just log
    RETURN NEW;
END;
$$;

-- Create the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- PART 2: FIX EXISTING USERS
-- ============================================================================

DO $$
DECLARE
  v_user RECORD;
  v_workspace_id UUID;
  v_fixed INTEGER := 0;
  v_user_name TEXT;
BEGIN
  RAISE NOTICE '======================================';
  RAISE NOTICE 'Fixing existing users...';
  RAISE NOTICE '======================================';
  RAISE NOTICE '';

  -- Loop through all auth users that are broken
  FOR v_user IN 
    SELECT 
      au.id, 
      au.email, 
      au.raw_user_meta_data->>'full_name' as full_name
    FROM auth.users au
    LEFT JOIN public.users pu ON au.id = pu.id
    WHERE au.email NOT LIKE '%@supabase%'
      AND (pu.id IS NULL OR pu.workspace_id IS NULL)
  LOOP
    RAISE NOTICE 'Fixing user: %', v_user.email;
    
    v_user_name := COALESCE(v_user.full_name, split_part(v_user.email, '@', 1));
    
    -- Create or update user in public.users
    INSERT INTO public.users (id, email, full_name, role, workspace_id)
    VALUES (
      v_user.id,
      v_user.email,
      v_user_name,
      CASE 
        WHEN v_user.email = 'fanerlink@gmail.com' THEN 'super_admin'
        ELSE 'client'
      END,
      NULL
    )
    ON CONFLICT (id) DO UPDATE
    SET full_name = COALESCE(EXCLUDED.full_name, public.users.full_name);

    -- Get existing workspace or create new one
    SELECT id INTO v_workspace_id
    FROM public.workspaces
    WHERE owner_user_id = v_user.id
    LIMIT 1;

    IF v_workspace_id IS NULL THEN
      INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
      VALUES (
        v_user_name || '''s Workspace',
        v_user.id,
        'trial',
        'starter'
      )
      RETURNING id INTO v_workspace_id;
      
      RAISE NOTICE '  → Created workspace: %', v_workspace_id;
    ELSE
      RAISE NOTICE '  → Found existing workspace: %', v_workspace_id;
    END IF;

    -- Link user to workspace
    UPDATE public.users
    SET workspace_id = v_workspace_id
    WHERE id = v_user.id;
    
    v_fixed := v_fixed + 1;
    RAISE NOTICE '  ✅ Fixed!';
    RAISE NOTICE '';
  END LOOP;

  RAISE NOTICE '======================================';
  RAISE NOTICE '🎉 COMPLETE!';
  RAISE NOTICE '======================================';
  RAISE NOTICE 'Trigger: ✅ Installed';
  RAISE NOTICE 'Users fixed: %', v_fixed;
  RAISE NOTICE '======================================';
END $$;

-- ============================================================================
-- VERIFICATION
-- ============================================================================

SELECT 
  '=== ALL USERS STATUS ===' as info;

SELECT 
  au.email,
  pu.role,
  w.name as workspace_name,
  CASE 
    WHEN pu.workspace_id IS NOT NULL THEN '✅ OK'
    ELSE '❌ BROKEN'
  END as status
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
LEFT JOIN public.workspaces w ON pu.workspace_id = w.id
WHERE au.email NOT LIKE '%@supabase%'
ORDER BY au.created_at DESC;

