-- ============================================================================
-- RESET PASSWORD FOR fanerlink@gmail.com (ADMIN METHOD)
-- ============================================================================
-- NOTE: This resets the password directly in the database
-- USE THIS ONLY if you can't access forgot password email
-- ============================================================================

-- Get user ID first
SELECT id, email FROM auth.users 
WHERE email = 'fanerlink@gmail.com';

-- Then in Supabase Dashboard:
-- 1. Go to: Authentication → Users
-- 2. Find: fanerlink@gmail.com
-- 3. Click the "..." menu → "Reset Password"
-- 4. Choose: "Send reset email" OR "Set new password manually"

-- ============================================================================
-- ALTERNATIVE: Set password manually via SQL
-- ============================================================================
-- WARNING: This requires service_role access and is for emergency only
-- 
-- Use Supabase Dashboard instead for safer password reset!
-- ============================================================================

