-- ============================================================================
-- CHECK AUTH STATUS FOR fanerlink@gmail.com
-- ============================================================================

-- 1. Check if user exists in auth.users (any case variation)
SELECT 
  id,
  email,
  email_confirmed_at,
  created_at,
  last_sign_in_at
FROM auth.users
WHERE LOWER(email) = 'fanerlink@gmail.com'
ORDER BY created_at DESC;

-- 2. Check if user exists in public.users
SELECT 
  u.id,
  u.email,
  u.full_name,
  u.role,
  u.workspace_id,
  w.name as workspace_name
FROM public.users u
LEFT JOIN public.workspaces w ON u.workspace_id = w.id
WHERE LOWER(u.email) = 'fanerlink@gmail.com';

-- 3. Count all auth users
SELECT 'Total auth users:' as info, COUNT(*) as count
FROM auth.users;

-- 4. List all auth users (for debugging)
SELECT 
  email,
  email_confirmed_at IS NOT NULL as confirmed,
  created_at
FROM auth.users
ORDER BY created_at DESC
LIMIT 10;

