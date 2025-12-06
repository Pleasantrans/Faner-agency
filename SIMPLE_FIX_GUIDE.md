# 🔄 Simple Fix - Delete & Recreate User

## Problem
User `jean@test.com` has persistent configuration errors that scripts can't fix.

## Solution
**Delete user completely and register again** - Fresh start!

---

## 🎯 METHOD 1: Via SQL Script (Recommended)

### Step 1: Run Delete Script

**File**: `scripts/delete-and-recreate-user.sql`

In Supabase SQL Editor:

```sql
DO $$
DECLARE
  v_email TEXT := 'jean@test.com';  -- Email to delete
  v_user_id UUID;
BEGIN
  RAISE NOTICE 'Deleting user: %', v_email;
  
  SELECT id INTO v_user_id FROM auth.users WHERE email = v_email;

  IF v_user_id IS NOT NULL THEN
    DELETE FROM public.users WHERE id = v_user_id;
    DELETE FROM public.workspaces WHERE owner_user_id = v_user_id;
    DELETE FROM auth.users WHERE id = v_user_id;
    
    RAISE NOTICE '✅ User deleted completely';
  ELSE
    RAISE NOTICE 'User not found';
  END IF;

  RAISE NOTICE 'NOW: Register again at /ht/auth/register';
END $$;
```

### Step 2: Register Again

1. Go to: `http://localhost:3001/ht/auth/register`
2. Fill form:
   ```
   Full Name: Jean Baptiste
   Email: jean@test.com
   Password: Client123!
   Workspace: Jean Business
   ```
3. Click "Kreye Kont"
4. Wait for success message
5. Redirect to login
6. Login with new credentials

### Step 3: Done!
✅ Fresh account with proper configuration

---

## 🎯 METHOD 2: Via Supabase Dashboard

### Step 1: Delete User

1. **Go to Supabase**:
   ```
   https://ioeyzpgozkuusbrhfpyp.supabase.co
   ```

2. **Navigate to Authentication**:
   - Click "Authentication" in sidebar
   - Click "Users"

3. **Find User**:
   - Search for `jean@test.com`
   - Click on the user

4. **Delete**:
   - Click "..." menu
   - Click "Delete user"
   - Confirm deletion

### Step 2: Clean Database

Run this to clean orphaned data:

```sql
-- Clean any leftover data
DELETE FROM public.users WHERE email = 'jean@test.com';
DELETE FROM public.workspaces WHERE name LIKE '%jean%' AND owner_user_id NOT IN (SELECT id FROM public.users);
```

### Step 3: Register Again

Same as Method 1 Step 2

---

## 🎯 METHOD 3: Keep Same User, Fix Manually

If you want to keep the auth.users entry:

```sql
DO $$
DECLARE
  v_user_id UUID;
  v_workspace_id UUID;
  v_email TEXT := 'jean@test.com';
BEGIN
  -- Get user ID
  SELECT id INTO v_user_id FROM auth.users WHERE email = v_email;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User not found in auth.users';
  END IF;

  -- Clean existing data
  DELETE FROM public.users WHERE id = v_user_id;
  DELETE FROM public.workspaces WHERE owner_user_id = v_user_id;

  -- Create user in public.users FIRST
  INSERT INTO public.users (id, email, full_name, role, workspace_id)
  VALUES (v_user_id, v_email, 'Jean Baptiste', 'client', NULL);

  -- Create workspace
  INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
  VALUES ('Jean Business', v_user_id, 'trial', 'starter')
  RETURNING id INTO v_workspace_id;

  -- Link user to workspace
  UPDATE public.users SET workspace_id = v_workspace_id WHERE id = v_user_id;

  RAISE NOTICE '✅ User fixed! Try logging in now.';
END $$;
```

---

## ✅ Recommended Approach

**Use METHOD 1** - Cleanest solution:

1. ✅ Delete completely via script
2. ✅ Register fresh via web form
3. ✅ Success message shows
4. ✅ Login works immediately

**Advantages**:
- Clean slate
- Tests registration flow
- Verifies success message works
- No orphaned data

---

## 🔍 Verify Success

After registration, check:

```sql
-- Should show user properly configured
SELECT 
  u.email,
  u.role,
  u.workspace_id IS NOT NULL as has_workspace,
  w.name as workspace_name
FROM public.users u
LEFT JOIN public.workspaces w ON u.workspace_id = w.id
WHERE u.email = 'jean@test.com';
```

Expected result:
```
email           | role   | has_workspace | workspace_name
jean@test.com   | client | true          | Jean Business
```

---

**Choose your method and let's fix this once and for all! 🚀**

