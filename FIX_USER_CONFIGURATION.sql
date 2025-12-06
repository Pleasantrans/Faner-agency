-- ============================================================================
-- FIX USER CONFIGURATION INCOMPLETE
-- Email: fanerlink@gmail.com
-- ============================================================================
-- This error means:
-- ✅ User exists in auth.users
-- ❌ User NOT in public.users OR missing data
-- ============================================================================

-- Step 1: Check current status
SELECT 'AUTH USER:' as check_type, id, email, email_confirmed_at
FROM auth.users
WHERE LOWER(email) = 'fanerlink@gmail.com';

SELECT 'PUBLIC USER:' as check_type, id, email, full_name, role, workspace_id
FROM public.users
WHERE LOWER(email) = 'fanerlink@gmail.com';

-- Step 2: Fix - Create/Update user in public.users with workspace
DO $$
DECLARE
  v_user_id UUID;
  v_workspace_id UUID;
  v_email TEXT := 'fanerlink@gmail.com';
BEGIN
  -- Get user ID from auth
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE LOWER(email) = v_email;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User not found in auth.users: %', v_email;
  END IF;

  -- Check if user exists in public.users
  IF EXISTS (SELECT 1 FROM public.users WHERE id = v_user_id) THEN
    RAISE NOTICE 'User exists in public.users, updating...';
    
    -- Update existing user
    UPDATE public.users
    SET role = 'super_admin',
        full_name = COALESCE(full_name, 'Faner Agency Admin'),
        updated_at = NOW()
    WHERE id = v_user_id
    RETURNING workspace_id INTO v_workspace_id;

    -- If no workspace, create one
    IF v_workspace_id IS NULL THEN
      RAISE NOTICE 'No workspace found, creating...';
      
      INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
      VALUES ('Faner Agency Admin', v_user_id, 'active', 'enterprise')
      RETURNING id INTO v_workspace_id;

      UPDATE public.users
      SET workspace_id = v_workspace_id
      WHERE id = v_user_id;
    END IF;

  ELSE
    RAISE NOTICE 'User NOT in public.users, creating...';
    
    -- Create workspace first
    INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
    VALUES ('Faner Agency Admin', v_user_id, 'active', 'enterprise')
    RETURNING id INTO v_workspace_id;

    -- Create user
    INSERT INTO public.users (id, email, full_name, role, workspace_id)
    VALUES (v_user_id, v_email, 'Faner Agency Admin', 'super_admin', v_workspace_id);
  END IF;

  RAISE NOTICE '✅ User configuration complete!';
  RAISE NOTICE 'User ID: %', v_user_id;
  RAISE NOTICE 'Workspace ID: %', v_workspace_id;
END $$;

-- Step 3: Verify fix
SELECT 
  u.id,
  u.email,
  u.full_name,
  u.role,
  u.workspace_id,
  w.name as workspace_name,
  w.subscription_status
FROM public.users u
LEFT JOIN public.workspaces w ON u.workspace_id = w.id
WHERE LOWER(u.email) = 'fanerlink@gmail.com';

