-- ============================================================================
-- CREATE SUPER ADMIN USER - FIXED VERSION
-- Email: fanerlink@gmail.com
-- Project: https://ioeyzpgozkuusbrhfpyp.supabase.co
-- ============================================================================

DO $$
DECLARE
  user_id UUID;
  workspace_id UUID;
  user_email TEXT := 'fanerlink@gmail.com';
BEGIN
  -- Step 1: Get the user ID from auth.users
  SELECT id INTO user_id
  FROM auth.users
  WHERE email = user_email;

  IF user_id IS NULL THEN
    RAISE EXCEPTION 'User % not found in auth.users. Please register via the app first.', user_email;
  END IF;

  RAISE NOTICE '✅ Found user in auth.users: %', user_id;

  -- Step 2: Confirm email if not already confirmed
  UPDATE auth.users
  SET email_confirmed_at = COALESCE(email_confirmed_at, NOW())
  WHERE id = user_id;

  RAISE NOTICE '✅ Email confirmed';

  -- Step 3: Create user in public.users FIRST (without workspace)
  INSERT INTO public.users (id, email, full_name, role, workspace_id)
  VALUES (
    user_id,
    user_email,
    'Faner Agency Admin',
    'super_admin',
    NULL  -- No workspace yet
  )
  ON CONFLICT (id) DO UPDATE
  SET role = 'super_admin',
      updated_at = NOW();

  RAISE NOTICE '✅ User created/updated in public.users';

  -- Step 4: Create workspace (now user exists in public.users)
  INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
  VALUES ('Faner Agency Admin', user_id, 'active', 'enterprise')
  ON CONFLICT DO NOTHING
  RETURNING id INTO workspace_id;

  -- If workspace already exists, get its ID
  IF workspace_id IS NULL THEN
    SELECT id INTO workspace_id
    FROM public.workspaces
    WHERE owner_user_id = user_id
    LIMIT 1;
  END IF;

  RAISE NOTICE '✅ Workspace created: %', workspace_id;

  -- Step 5: Update user with workspace_id
  UPDATE public.users u
  SET workspace_id = workspace_id,
      updated_at = NOW()
  WHERE u.id = user_id;

  RAISE NOTICE '✅ User linked to workspace';

  -- Display final result
  RAISE NOTICE '========================================';
  RAISE NOTICE 'SUPER ADMIN SETUP COMPLETE!';
  RAISE NOTICE '========================================';
  
END $$;

-- Verify setup
SELECT 
  u.id,
  u.email,
  u.full_name,
  u.role,
  u.workspace_id,
  w.name as workspace_name,
  w.subscription_status,
  u.created_at
FROM public.users u
LEFT JOIN public.workspaces w ON u.workspace_id = w.id
WHERE u.email = 'fanerlink@gmail.com';

