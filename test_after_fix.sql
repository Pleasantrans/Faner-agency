-- ============================================================================
-- RUN THIS AFTER SIMPLE_FIX.sql TO VERIFY EVERYTHING WORKS
-- ============================================================================

-- Test 1: Check trigger exists and is enabled
SELECT 
  '=== TEST 1: TRIGGER STATUS ===' as test,
  '' as result;

SELECT 
  tgname as trigger_name,
  CASE 
    WHEN tgenabled = 'O' THEN '✅ ENABLED'
    ELSE '❌ DISABLED'
  END as status,
  tgtype as type
FROM pg_trigger
WHERE tgname = 'on_auth_user_created';

-- Expected: 1 row showing trigger_name and ✅ ENABLED

-- ============================================================================

-- Test 2: Check trigger function exists
SELECT 
  '' as spacer,
  '=== TEST 2: TRIGGER FUNCTION ===' as test,
  '' as result;

SELECT 
  proname as function_name,
  '✅ EXISTS' as status
FROM pg_proc
WHERE proname = 'handle_new_user';

-- Expected: 1 row showing handle_new_user and ✅ EXISTS

-- ============================================================================

-- Test 3: Check all users are properly configured
SELECT 
  '' as spacer,
  '=== TEST 3: ALL USERS STATUS ===' as test,
  '' as result;

SELECT 
  au.email,
  pu.role,
  w.name as workspace_name,
  CASE 
    WHEN pu.id IS NULL THEN '❌ NO PUBLIC USER'
    WHEN pu.workspace_id IS NULL THEN '❌ NO WORKSPACE'
    ELSE '✅ OK'
  END as status
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
LEFT JOIN public.workspaces w ON pu.workspace_id = w.id
WHERE au.email NOT LIKE '%@supabase%'
ORDER BY au.created_at DESC;

-- Expected: All users show ✅ OK in status column

-- ============================================================================

-- Test 4: Count broken users (should be 0)
SELECT 
  '' as spacer,
  '=== TEST 4: BROKEN USERS COUNT ===' as test,
  '' as result;

SELECT 
  COUNT(*) as broken_users,
  CASE 
    WHEN COUNT(*) = 0 THEN '✅ NO BROKEN USERS'
    ELSE '❌ STILL HAVE BROKEN USERS'
  END as status
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE au.email NOT LIKE '%@supabase%'
AND (pu.id IS NULL OR pu.workspace_id IS NULL);

-- Expected: broken_users = 0, status = ✅ NO BROKEN USERS

-- ============================================================================

-- Test 5: Verify RLS policies exist
SELECT 
  '' as spacer,
  '=== TEST 5: RLS POLICIES ===' as test,
  '' as result;

SELECT 
  schemaname,
  tablename,
  policyname,
  '✅ EXISTS' as status
FROM pg_policies
WHERE tablename IN ('users', 'workspaces')
ORDER BY tablename, policyname;

-- Expected: Multiple rows showing policies for users and workspaces tables

-- ============================================================================

SELECT 
  '' as spacer,
  '========================================' as result,
  '' as spacer2;

SELECT 
  CASE 
    WHEN (SELECT COUNT(*) FROM pg_trigger WHERE tgname = 'on_auth_user_created') > 0
    AND (SELECT COUNT(*) FROM pg_proc WHERE proname = 'handle_new_user') > 0
    AND (SELECT COUNT(*) FROM auth.users au LEFT JOIN public.users pu ON au.id = pu.id 
         WHERE au.email NOT LIKE '%@supabase%' AND (pu.id IS NULL OR pu.workspace_id IS NULL)) = 0
    THEN '🎉 ALL TESTS PASSED! SYSTEM READY!'
    ELSE '❌ SOME TESTS FAILED - CHECK ABOVE'
  END as final_status;

SELECT 
  '========================================' as result;

