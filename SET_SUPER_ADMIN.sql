-- ==============================================================
-- CONFIGURE fanerlink@gmail.com KÒM SUPER ADMIN
-- ==============================================================
-- Script pou configure kompletman yon kont super admin
-- ==============================================================

DO $$
DECLARE
  v_user_id UUID;
  v_workspace_id UUID;
  v_email TEXT := 'fanerlink@gmail.com';
BEGIN
  RAISE NOTICE '========================================';
  RAISE NOTICE 'CONFIGURATION SUPER ADMIN';
  RAISE NOTICE 'Email: %', v_email;
  RAISE NOTICE '========================================';
  
  -- 1. Verifye si user egziste nan auth.users
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE email = v_email;
  
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '❌ User % not found in auth.users!', v_email;
  END IF;
  
  RAISE NOTICE '✅ User ID: %', v_user_id;
  
  -- 2. Konfime email si pa konfime ankò
  UPDATE auth.users 
  SET email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
      updated_at = NOW()
  WHERE id = v_user_id;
  
  RAISE NOTICE '✅ Email confirmed';
  
  -- 3. Kreye oswa update public.users ak role super_admin
  INSERT INTO public.users (
    id, 
    email, 
    full_name, 
    role, 
    created_at
  )
  VALUES (
    v_user_id, 
    v_email, 
    'Super Admin', 
    'super_admin',  -- 🔑 SUPER ADMIN ROLE
    NOW()
  )
  ON CONFLICT (id) DO UPDATE 
  SET role = 'super_admin',  -- 🔑 Update role
      email = EXCLUDED.email,
      updated_at = NOW();
  
  RAISE NOTICE '✅ User role set to SUPER_ADMIN';
  
  -- 4. Kreye workspace si pa egziste
  INSERT INTO public.workspaces (
    id,
    owner_user_id, 
    name, 
    created_at
  )
  VALUES (
    gen_random_uuid(),
    v_user_id, 
    'Fanerlink Agency', 
    NOW()
  )
  ON CONFLICT DO NOTHING
  RETURNING id INTO v_workspace_id;
  
  -- Get workspace ID if already exists
  IF v_workspace_id IS NULL THEN
    SELECT id INTO v_workspace_id
    FROM public.workspaces
    WHERE owner_user_id = v_user_id
    LIMIT 1;
  END IF;
  
  RAISE NOTICE '✅ Workspace ID: %', v_workspace_id;
  
  -- 5. Link user ak workspace
  UPDATE public.users 
  SET workspace_id = v_workspace_id,
      updated_at = NOW()
  WHERE id = v_user_id;
  
  RAISE NOTICE '✅ User linked to workspace';
  
  -- 6. Final message
  RAISE NOTICE '========================================';
  RAISE NOTICE '🎉 SUPER ADMIN CONFIGURATION COMPLETE!';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Email: %', v_email;
  RAISE NOTICE 'Role: SUPER_ADMIN';
  RAISE NOTICE 'User ID: %', v_user_id;
  RAISE NOTICE 'Workspace ID: %', v_workspace_id;
  RAISE NOTICE '========================================';
  RAISE NOTICE '';
  RAISE NOTICE '🔐 LOGIN INFO:';
  RAISE NOTICE 'URL: http://localhost:3001/ht/auth/login';
  RAISE NOTICE 'Email: %', v_email;
  RAISE NOTICE 'Password: (ou modpas)';
  RAISE NOTICE 'Redirect: /ht/super-admin/dashboard';
  RAISE NOTICE '========================================';
  
END $$;

-- ==============================================================
-- VERIFICATION
-- ==============================================================

SELECT 
  '🔍 VERIFICATION' as section,
  '' as detail_1,
  '' as detail_2,
  '' as detail_3;

-- Verifye auth.users
SELECT 
  '✅ AUTH USER' as section,
  u.id::text as user_id,
  u.email,
  CASE 
    WHEN u.email_confirmed_at IS NOT NULL THEN '✅ Confirmed'
    ELSE '❌ Not confirmed'
  END as email_status
FROM auth.users u
WHERE u.email = 'fanerlink@gmail.com';

-- Verifye public.users
SELECT 
  '✅ PUBLIC USER' as section,
  pu.id::text as user_id,
  pu.email,
  pu.role as role,
  CASE 
    WHEN pu.role = 'super_admin' THEN '🔑 SUPER ADMIN'
    ELSE '👤 ' || pu.role
  END as role_display
FROM public.users pu
WHERE pu.email = 'fanerlink@gmail.com';

-- Verifye workspace
SELECT 
  '✅ WORKSPACE' as section,
  w.id::text as workspace_id,
  w.name,
  CASE 
    WHEN w.owner_user_id = (SELECT id FROM auth.users WHERE email = 'fanerlink@gmail.com')
    THEN '✅ Owner'
    ELSE '⚠️ Not owner'
  END as owner_status
FROM public.workspaces w
WHERE w.owner_user_id = (
  SELECT id FROM auth.users WHERE email = 'fanerlink@gmail.com'
);

-- Verification finale
SELECT 
  '🎯 FINAL CHECK' as section,
  u.email,
  u.full_name,
  u.role,
  w.name as workspace_name,
  CASE 
    WHEN u.role = 'super_admin' THEN '✅ READY TO LOGIN AS SUPER ADMIN!'
    ELSE '⚠️ Role not super_admin'
  END as status
FROM public.users u
LEFT JOIN public.workspaces w ON u.workspace_id = w.id
WHERE u.email = 'fanerlink@gmail.com';

