# 🧪 Test Complete System - Step by Step Guide

## 🎯 Objective
Test both Super Admin and Client dashboards with real data to verify all functionality works correctly.

---

## 📋 PART 1: CREATE TEST CLIENT ACCOUNT

### Step 1: Logout from Super Admin
1. In browser, click user dropdown (top right)
2. Click "Dekonekte" (Logout)
3. Should redirect to login page

### Step 2: Go to Register Page
```
http://localhost:3001/ht/auth/register
```

### Step 3: Fill Registration Form
```
Full Name (Non Konplè): Jean Baptiste
Email (Imèl): jean@test.com
Password (Modpas): Client123!
Workspace Name (Non Espas Travay): Jean Business
```

### Step 4: Submit
- Click "Kreye Kont" button
- Wait for confirmation
- Should auto-login and redirect to `/ht/client/dashboard`

### Expected Result:
✅ Account created
✅ Auto-logged in
✅ Redirected to client dashboard
✅ Dashboard shows 0 stats (empty account)

---

## 📊 PART 2: ADD SAMPLE DATA

### Step 1: Open Supabase SQL Editor
```
https://ioeyzpgozkuusbrhfpyp.supabase.co
→ SQL Editor
→ New Query
```

### Step 2: Copy Sample Data Script
Open file: `scripts/create-sample-data.sql`

**OR** copy the script (make sure email is 'jean@test.com')

### Step 3: Run Script
- Click "RUN" button ▶️
- Wait for completion (~5-10 seconds)

### Expected Output:
```
NOTICE: ✅ Found client: jean@test.com
NOTICE: 📦 Creating sample products...
NOTICE: ✅ Products created
NOTICE: 📝 Creating sample content...
NOTICE: ✅ Content created
...
NOTICE: 🎉 SAMPLE DATA CREATED SUCCESSFULLY!
NOTICE: Created:
NOTICE:   - 5 Products
NOTICE:   - 5 Content items
NOTICE:   - 5 Scheduled posts
NOTICE:   - 7 Leads
NOTICE:   - 3 Funnels
NOTICE:   - 5 Transactions ($116.25 revenue)

Verification table showing counts
```

---

## 🎨 PART 3: TEST CLIENT DASHBOARD

### Step 1: Refresh Dashboard
```
http://localhost:3001/ht/client/dashboard
```
Press F5 or Ctrl+R

### Step 2: Verify Stats Cards

#### Card 1: Posts Created
- **Expected**: 5
- **Icon**: Blue FileText
- **Label**: "Posts Created"

#### Card 2: Posts Scheduled
- **Expected**: 2 (some are scheduled, some published)
- **Icon**: Yellow Calendar
- **Label**: "Posts Scheduled"

#### Card 3: Posts Published
- **Expected**: 3
- **Icon**: Green CheckCircle
- **Label**: "Posts Published"

#### Card 4: Total Leads
- **Expected**: 7
- **Icon**: Purple Users
- **Label**: "Total Leads"

### Step 3: Check Performance Chart
- **Chart visible**: ✅
- **Shows 7 days**: Lun, Mad, Mèk, Jed, Van, Sam, Dim
- **Purple line**: Posts
- **Green line**: Leads
- **Interactive tooltip**: Hover works
- **Legend shown**: Purple = Posts, Green = Leads

### Step 4: Check Enhanced Stats

#### Total Views Card (Blue Gradient)
- **Background**: Blue gradient
- **Value**: 0 (no tracking yet)
- **Trend**: +12% this week
- **Icon**: Eye icon

#### Affiliate Revenue Card (Green Gradient)
- **Background**: Green gradient
- **Value**: $116 (from transactions)
- **Label**: "This month"
- **Icon**: Dollar sign

### Step 5: Check Upcoming Posts
- **Section visible**: ✅
- **Shows**: Scheduled posts
- **Empty state**: "Pa gen post scheduled" (if none)
- **With posts**: Shows title, platform, time
- **Link**: "Wè tout →" to content page

### Step 6: Check AI Suggestions
- **Card background**: Purple to pink gradient
- **Icon**: Zap (lightning)
- **Suggestion 1**: Create content for products
- **Suggestion 2**: Optimize funnel
- **Action buttons**: "Kòmanse kounye a", "Aprann plis"
- **Links work**: ✅

### Step 7: Test Quick Actions
Click each action card and verify navigation:

1. **Launch Product Research** (Blue)
   - Goes to: `/ht/client/products`
   
2. **Generate Content** (Purple)
   - Goes to: `/ht/client/content`
   
3. **Create Funnel** (Green)
   - Goes to: `/ht/client/funnels`
   
4. **View Leads** (Yellow)
   - Goes to: `/ht/client/leads`

### Step 8: Test Sidebar Navigation
Click each menu item:
- Dashboard ✅ (already here)
- Products → `/ht/client/products`
- Content → `/ht/client/content`
- Funnels → `/ht/client/funnels`
- Analytics → `/ht/client/analytics`
- Leads → `/ht/client/leads`

### Step 9: Test Language Switcher
- Click language dropdown (HT/EN/ES)
- Select "EN"
- Page reloads with English labels
- Select "HT" to return to Creole

### Step 10: Test User Menu
- Click user dropdown (top right)
- Verify shows:
  - Name: "Jean Baptiste"
  - Email: "jean@test.com"
  - Workspace: "Jean Business"
  - Role badge: "Client" (NOT "Super Admin")
- Click "Dekonekte" to logout

---

## 👑 PART 4: TEST SUPER ADMIN DASHBOARD

### Step 1: Login as Super Admin
```
http://localhost:3001/ht/auth/login

Email: fanerlink@gmail.com
Password: Fanie1996$
```

### Step 2: Verify Global Stats
- **Total Clients**: Should show 1 (or more if multiple workspaces)
- **MRR**: Monthly recurring revenue
- **Posts Today**: Posts created today
- **Active Funnels**: Funnels with status 'active'

### Step 3: Check Super Admin Features
- **Menu items**: Dashboard, Tenants, Billing, Settings
- **NO client menu items**: Products, Content, Funnels, etc.
- **User dropdown**: Shows "Super Admin" badge
- **Can access**: `/ht/super-admin/*` routes

### Step 4: Test Tenants Page
```
http://localhost:3001/ht/super-admin/tenants
```
- Should show list of all workspaces
- Should see "Jean Business" in list
- Should see "Faner Agency Admin" in list

---

## 🔐 PART 5: VERIFY MULTI-TENANT ISOLATION

### Test 1: Create Second Client

1. **Logout from Super Admin**

2. **Register second client**:
   ```
   Full Name: Marie Dubois
   Email: marie@test.com
   Password: Client123!
   Workspace: Marie Business
   ```

3. **Login as marie@test.com**

4. **Verify isolation**:
   - Stats should be 0 (no data)
   - Should NOT see Jean's products
   - Should NOT see Jean's leads
   - Different workspace_id

### Test 2: Add Data to Marie's Account

1. **Run sample data script** again (change email in script to 'marie@test.com')
2. **Refresh dashboard**
3. **Verify Marie's data** appears

### Test 3: Verify Jean Can't See Marie's Data

1. **Logout from Marie**
2. **Login as Jean** (jean@test.com)
3. **Check products/leads**:
   - Should ONLY see Jean's data
   - Should NOT see Marie's data
   - Stats independent

---

## 📊 PART 6: TEST DATA VERIFICATION

### SQL Verification Queries

```sql
-- Check all workspaces
SELECT id, name, owner_user_id, subscription_status
FROM public.workspaces
ORDER BY created_at DESC;

-- Check users and their workspaces
SELECT u.email, u.role, w.name as workspace
FROM public.users u
LEFT JOIN public.workspaces w ON u.workspace_id = w.id
WHERE u.email IN ('jean@test.com', 'marie@test.com', 'fanerlink@gmail.com')
ORDER BY u.created_at DESC;

-- Check data counts per workspace
SELECT 
  w.name as workspace,
  (SELECT COUNT(*) FROM public.products WHERE workspace_id = w.id) as products,
  (SELECT COUNT(*) FROM public.content_library WHERE workspace_id = w.id) as content,
  (SELECT COUNT(*) FROM public.leads WHERE workspace_id = w.id) as leads,
  (SELECT COUNT(*) FROM public.funnels WHERE workspace_id = w.id) as funnels
FROM public.workspaces w
ORDER BY w.created_at DESC;
```

---

## ✅ SUCCESS CRITERIA

### Dashboard Functionality:
- [ ] Super Admin can login and see global stats
- [ ] Client can register new account
- [ ] Client can login and see personal dashboard
- [ ] Stats display correctly with data
- [ ] Charts render properly
- [ ] Quick actions navigate correctly
- [ ] Language switcher works
- [ ] User dropdown shows correct info

### Multi-Tenant:
- [ ] Each workspace has unique ID
- [ ] Clients only see their own data
- [ ] RLS policies enforce isolation
- [ ] Super admin can see all workspaces

### Data Integrity:
- [ ] Sample data creates successfully
- [ ] Foreign keys maintain referential integrity
- [ ] Counts match database queries
- [ ] No orphaned records

### UI/UX:
- [ ] Responsive design works
- [ ] Dark mode toggle (if implemented)
- [ ] Icons display correctly
- [ ] Colors/gradients render
- [ ] Loading states show
- [ ] Error messages clear

---

## 🐛 Common Issues & Fixes

### Issue: Dashboard shows 0 stats after adding data
**Fix**: Hard refresh (Ctrl+Shift+R) or clear cache

### Issue: Sample data script fails
**Fix**: 
- Verify client account exists
- Check email in script matches registered email
- Ensure workspace_id exists

### Issue: Client sees other client's data
**Fix**: 
- Check RLS policies
- Verify workspace_id isolation
- Run: `SELECT * FROM public.users WHERE email = 'client@test.com'`

### Issue: Charts don't display
**Fix**:
- Check recharts library installed
- Verify data structure
- Check browser console for errors

---

## 🎉 COMPLETION CHECKLIST

- [ ] Super Admin dashboard tested ✅
- [ ] Client registration works ✅
- [ ] Client dashboard displays ✅
- [ ] Sample data loads successfully ✅
- [ ] Stats show correct numbers ✅
- [ ] Charts render properly ✅
- [ ] Navigation works ✅
- [ ] Multi-tenant isolation verified ✅
- [ ] Both clients tested independently ✅
- [ ] No console errors ✅

---

**Once all tests pass, the system is ready for production! 🚀**

