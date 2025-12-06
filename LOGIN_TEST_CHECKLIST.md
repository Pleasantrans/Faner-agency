# 🧪 Login Flow Test Checklist

## 🎯 TEST 1: SUPER ADMIN LOGIN

### Credentials
```
Email: fanerlink@gmail.com
Password: Fanie1996$
URL: http://localhost:3001/ht/auth/login
```

### Expected Flow
```
1. Login Page Loads ✓
   → Form visible
   → Email & Password fields
   → "Antre" button
   → Password visibility toggle (eye icon)

2. Enter Credentials ✓
   → Type email
   → Type password
   → Can view password with eye icon

3. Click "Antre" ✓
   → Loading state shows
   → No errors in console

4. Redirect ✓
   → Redirects to /ht/super-admin/dashboard
   → URL changes
   → No redirect loop

5. Dashboard Loads ✓
   → Sidebar appears (left)
   → Topbar appears (top)
   → Stats cards visible
   → User info in topbar
```

---

## ✅ Success Criteria

### Dashboard Elements:
- [ ] **Sidebar**
  - [ ] Logo "F" + "FANER"
  - [ ] Menu items clickable
  - [ ] Active state on "Dashboard"

- [ ] **Topbar**
  - [ ] User name: "Faner Agency Admin"
  - [ ] Workspace: "Faner Agency Admin"
  - [ ] Language switcher (HT/EN/ES)
  - [ ] User dropdown works
  - [ ] "Super Admin" badge visible

- [ ] **Stats Cards**
  - [ ] Total Clients: 0 (or more)
  - [ ] MRR: $0
  - [ ] Posts Today: 0
  - [ ] Active Funnels: 0

- [ ] **Charts**
  - [ ] Revenue chart (may be empty)
  - [ ] Activity chart (may be empty)

- [ ] **Console**
  - [ ] No errors (red messages)
  - [ ] Debug logs visible (🔍 📊 ✅)

---

## ❌ Common Issues

### Issue 1: "Invalid login credentials"
**Cause**: Wrong password or email
**Fix**: 
- Use exact: fanerlink@gmail.com (lowercase)
- Password: Fanie1996$ (case sensitive)
- Use eye icon to verify password

### Issue 2: "User configuration incomplete"
**Cause**: Missing public.users entry
**Fix**: Run FIX_USER_FINAL.sql again

### Issue 3: Blank page after login
**Cause**: Dashboard component error
**Fix**: 
- Check console (F12)
- Check server logs
- Verify Supabase connection

### Issue 4: Redirect loop (back to login)
**Cause**: Session not persisting
**Fix**:
- Clear cookies
- Hard refresh (Ctrl+Shift+R)
- Check middleware.ts

---

## 🎯 TEST 2: CLIENT LOGIN (After Super Admin Works)

### Step 1: Create Test Client
1. Logout from super admin
2. Go to: http://localhost:3001/ht/auth/register
3. Register:
   ```
   Full Name: Test Client
   Email: client@test.com
   Password: Client123!
   Workspace: Test Business
   ```

### Step 2: Login as Client
1. Login with client@test.com / Client123!
2. Should redirect to: /ht/client/dashboard
3. Should see client dashboard (different from super admin)

### Step 3: Verify Multi-tenant
1. Client should ONLY see their own data
2. Cannot access /ht/super-admin routes
3. Workspace isolated from super admin

---

## 📊 Test Results Template

```
TEST 1: SUPER ADMIN LOGIN
Date: [DATE]
Browser: Chrome
Server: localhost:3001

✓ Login page loads
✓ Can enter credentials
✓ Password visibility works
✓ Login submits
✓ Redirects to dashboard
✓ Dashboard displays
✓ Sidebar shows
✓ Topbar shows user info
✓ Stats load (even if 0)
✓ No console errors
✓ Language switcher works
✓ Logout works

Result: PASS ✅ / FAIL ❌
Notes: [Any observations]
```

---

## 🔍 Debug Console Commands

If you need to debug in browser console:

```javascript
// Check Supabase connection
console.log(process.env.NEXT_PUBLIC_SUPABASE_URL);

// Check current user
const { data: { user } } = await supabase.auth.getUser();
console.log('Current user:', user);

// Check user data
const { data } = await supabase.from('users').select('*').eq('email', 'fanerlink@gmail.com').single();
console.log('User data:', data);
```

---

**Ready to test! Report results below! 🚀**

