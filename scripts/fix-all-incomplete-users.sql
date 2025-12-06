-- ============================================================================
-- FIX ALL INCOMPLETE USER CONFIGURATIONS
-- This script fixes ANY user with "User configuration incomplete" error
-- Run this whenever you see that error message
-- ============================================================================

DO $$
DECLARE
  v_user RECORD;
  v_workspace_id UUID;
  v_fixed_count INTEGER := 0;
BEGIN
  RAISE NOTICE '🔍 Searching for incomplete user configurations...';
  RAISE NOTICE '========================================';

  -- Find all auth users without proper public.users setup
  FOR v_user IN 
    SELECT 
      au.id,
      au.email,
      au.raw_user_meta_data->>'full_name' as full_name,
      pu.id as public_user_id,
      pu.workspace_id as current_workspace_id
    FROM auth.users au
    LEFT JOIN public.users pu ON au.id = pu.id
    WHERE au.email NOT LIKE '%@supabase%'  -- Skip system users
  LOOP
    RAISE NOTICE 'Checking user: %', v_user.email;

    -- Case 1: User doesn't exist in public.users at all
    IF v_user.public_user_id IS NULL THEN
      RAISE NOTICE '  ❌ Missing in public.users - Creating...';
      
      -- Create user FIRST (without workspace)
      INSERT INTO public.users (id, email, full_name, role, workspace_id)
      VALUES (
        v_user.id,
        v_user.email,
        COALESCE(v_user.full_name, split_part(v_user.email, '@', 1)),
        CASE 
          WHEN v_user.email = 'fanerlink@gmail.com' THEN 'super_admin'
          ELSE 'client'
        END,
        NULL  -- No workspace yet
      );

      -- Now create workspace (user exists)
      INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
      VALUES (
        COALESCE(v_user.full_name, split_part(v_user.email, '@', 1)) || '''s Workspace',
        v_user.id,
        'trial',
        'starter'
      )
      RETURNING id INTO v_workspace_id;

      -- Link user to workspace
      UPDATE public.users
      SET workspace_id = v_workspace_id
      WHERE id = v_user.id;

      v_fixed_count := v_fixed_count + 1;
      RAISE NOTICE '  ✅ Created user and workspace';

    -- Case 2: User exists but missing workspace
    ELSIF v_user.current_workspace_id IS NULL THEN
      RAISE NOTICE '  ❌ Missing workspace - Creating...';
      
      -- Check if workspace exists for this user
      SELECT id INTO v_workspace_id
      FROM public.workspaces
      WHERE owner_user_id = v_user.id;

      -- Create workspace if doesn't exist
      IF v_workspace_id IS NULL THEN
        INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
        VALUES (
          COALESCE(v_user.full_name, split_part(v_user.email, '@', 1)) || '''s Workspace',
          v_user.id,
          'trial',
          'starter'
        )
        RETURNING id INTO v_workspace_id;
      END IF;

      -- Link user to workspace
      UPDATE public.users
      SET workspace_id = v_workspace_id,
          full_name = COALESCE(full_name, v_user.full_name, split_part(v_user.email, '@', 1))
      WHERE id = v_user.id;

      v_fixed_count := v_fixed_count + 1;
      RAISE NOTICE '  ✅ Linked to workspace';

    ELSE
      RAISE NOTICE '  ✅ Already configured correctly';
    END IF;

  END LOOP;

  RAISE NOTICE '========================================';
  RAISE NOTICE '🎉 DONE! Fixed % user(s)', v_fixed_count;
  RAISE NOTICE '========================================';

END $$;

-- Verify all users are now properly configured
SELECT 
  '📊 VERIFICATION:' as status,
  COUNT(*) as total_auth_users,
  COUNT(pu.id) as users_in_public,
  COUNT(pu.workspace_id) as users_with_workspace
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE au.email NOT LIKE '%@supabase%';

-- Show all users and their status
SELECT 
  au.email,
  pu.role,
  w.name as workspace,
  CASE 
    WHEN pu.id IS NULL THEN '❌ Missing in public.users'
    WHEN pu.workspace_id IS NULL THEN '⚠️ Missing workspace'
    ELSE '✅ OK'
  END as status
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
LEFT JOIN public.workspaces w ON pu.workspace_id = w.id
WHERE au.email NOT LIKE '%@supabase%'
ORDER BY au.created_at DESC;

