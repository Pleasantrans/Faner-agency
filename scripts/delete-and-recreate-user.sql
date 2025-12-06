-- ============================================================================
-- DELETE USER & RECREATE PROPERLY
-- Use this to completely remove and recreate a problematic user
-- Change the email at line 10
-- ============================================================================

DO $$
DECLARE
  v_email TEXT := 'jean@test.com';  -- ← CHANGE THIS EMAIL
  v_user_id UUID;
  v_workspace_id UUID;
  v_user_name TEXT := 'Jean Baptiste';  -- ← CHANGE NAME
  v_workspace_name TEXT := 'Jean Business';  -- ← CHANGE WORKSPACE NAME
BEGIN
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Deleting and recreating user: %', v_email;
  RAISE NOTICE '========================================';

  -- Get user ID
  SELECT id INTO v_user_id FROM auth.users WHERE email = v_email;

  IF v_user_id IS NOT NULL THEN
    RAISE NOTICE '1. Found user ID: %', v_user_id;
    
    -- Delete from public tables (cascade will handle dependencies)
    RAISE NOTICE '2. Deleting from public.users...';
    DELETE FROM public.users WHERE id = v_user_id;
    
    RAISE NOTICE '3. Deleting workspace...';
    DELETE FROM public.workspaces WHERE owner_user_id = v_user_id;
    
    RAISE NOTICE '4. Deleting from auth.users...';
    DELETE FROM auth.users WHERE id = v_user_id;
    
    RAISE NOTICE '✅ User deleted completely';
  ELSE
    RAISE NOTICE 'User not found in auth.users';
  END IF;

  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ CLEANUP COMPLETE!';
  RAISE NOTICE '';
  RAISE NOTICE 'NOW: Register again at /ht/auth/register with:';
  RAISE NOTICE 'Email: %', v_email;
  RAISE NOTICE 'Password: (choose new password)';
  RAISE NOTICE 'Workspace: %', v_workspace_name;
  RAISE NOTICE '========================================';

END $$;

