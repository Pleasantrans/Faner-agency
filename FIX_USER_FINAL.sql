-- ============================================================================
-- FIX USER CONFIGURATION - FINAL VERSION (CORRECT ORDER)
-- Email: fanerlink@gmail.com
-- ============================================================================

DO $$
DECLARE
  v_user_id UUID;
  v_workspace_id UUID;
  v_email TEXT := 'fanerlink@gmail.com';
BEGIN
  -- Step 1: Get user ID from auth.users
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE LOWER(email) = v_email;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User % not found in auth.users', v_email;
  END IF;

  RAISE NOTICE 'Found user ID: %', v_user_id;

  -- Step 2: Create/Update user in public.users (WITHOUT workspace first)
  INSERT INTO public.users (id, email, full_name, role, workspace_id)
  VALUES (v_user_id, v_email, 'Faner Agency Admin', 'super_admin', NULL)
  ON CONFLICT (id) DO UPDATE
  SET role = 'super_admin',
      full_name = COALESCE(EXCLUDED.full_name, public.users.full_name, 'Faner Agency Admin'),
      updated_at = NOW();

  RAISE NOTICE 'User created/updated in public.users';

  -- Step 3: Create or get workspace
  SELECT id INTO v_workspace_id
  FROM public.workspaces
  WHERE owner_user_id = v_user_id;

  IF v_workspace_id IS NULL THEN
    INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
    VALUES ('Faner Agency Admin', v_user_id, 'active', 'enterprise')
    RETURNING id INTO v_workspace_id;
    
    RAISE NOTICE 'Workspace created: %', v_workspace_id;
  ELSE
    RAISE NOTICE 'Workspace already exists: %', v_workspace_id;
  END IF;

  -- Step 4: Link user to workspace
  UPDATE public.users
  SET workspace_id = v_workspace_id,
      updated_at = NOW()
  WHERE id = v_user_id;

  RAISE NOTICE '✅ Configuration complete!';
  RAISE NOTICE 'User ID: %', v_user_id;
  RAISE NOTICE 'Workspace ID: %', v_workspace_id;

END $$;

-- Verify the fix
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

