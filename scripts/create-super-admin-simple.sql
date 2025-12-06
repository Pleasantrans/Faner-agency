-- ============================================================================
-- CREATE SUPER ADMIN - SIMPLE VERSION (NO AMBIGUITY)
-- Email: fanerlink@gmail.com
-- ============================================================================

DO $$
DECLARE
  v_user_id UUID;
  v_workspace_id UUID;
  v_email TEXT := 'fanerlink@gmail.com';
BEGIN
  -- Get user from auth
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE email = v_email;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User not found: %. Register first at /ht/auth/register', v_email;
  END IF;

  -- Confirm email
  UPDATE auth.users
  SET email_confirmed_at = COALESCE(email_confirmed_at, NOW())
  WHERE id = v_user_id;

  -- Create user in public.users (without workspace first)
  INSERT INTO public.users (id, email, full_name, role)
  VALUES (v_user_id, v_email, 'Faner Agency Admin', 'super_admin')
  ON CONFLICT (id) DO UPDATE
  SET role = 'super_admin';

  -- Create workspace
  INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
  VALUES ('Faner Agency Admin', v_user_id, 'active', 'enterprise')
  ON CONFLICT DO NOTHING
  RETURNING id INTO v_workspace_id;

  -- Get workspace if already exists
  IF v_workspace_id IS NULL THEN
    SELECT id INTO v_workspace_id
    FROM public.workspaces
    WHERE owner_user_id = v_user_id;
  END IF;

  -- Link user to workspace
  UPDATE public.users
  SET workspace_id = v_workspace_id
  WHERE id = v_user_id;

  RAISE NOTICE '========================================';
  RAISE NOTICE 'SUCCESS! Super admin created';
  RAISE NOTICE 'Email: %', v_email;
  RAISE NOTICE 'User ID: %', v_user_id;
  RAISE NOTICE 'Workspace ID: %', v_workspace_id;
  RAISE NOTICE '========================================';
END $$;

-- Verify
SELECT 
  u.email,
  u.role,
  w.name as workspace,
  u.created_at
FROM public.users u
LEFT JOIN public.workspaces w ON u.workspace_id = w.id
WHERE u.email = 'fanerlink@gmail.com';

