# 🔧 Quick Fix - Create Super Admin

## ❌ Pwoblèm
```
Key (owner_user_id) is not present in table "users"
```

**Lakòz**: Trying to create workspace BEFORE user exists in `public.users`

---

## ✅ Solisyon

### **Opsyon 1: Script Fixed (Rekòmande)**

Use: `scripts/create-super-admin-fixed.sql`

**Order Fixed**:
1. ✅ Create user in `public.users` FIRST
2. ✅ Create workspace AFTER
3. ✅ Link user to workspace

---

### **Opsyon 2: Manual (Si Script Pa Mache)**

#### Step 1: Check if user exists in auth.users

```sql
SELECT id, email, email_confirmed_at
FROM auth.users
WHERE email = 'fanerlink@gmail.com';
```

**Rezilta Atann**: 
- ✅ Si gen rezilta → Kontinye Step 2
- ❌ Si pa gen → Kreye kont la dabò via `/ht/auth/register`

---

#### Step 2: Create user in public.users (WITHOUT workspace)

```sql
INSERT INTO public.users (id, email, full_name, role, workspace_id)
SELECT 
  id,
  'fanerlink@gmail.com',
  'Faner Agency Admin',
  'super_admin',
  NULL
FROM auth.users
WHERE email = 'fanerlink@gmail.com'
ON CONFLICT (id) DO UPDATE
SET role = 'super_admin';
```

---

#### Step 3: Create workspace

```sql
INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
SELECT 
  'Faner Agency Admin',
  id,
  'active',
  'enterprise'
FROM auth.users
WHERE email = 'fanerlink@gmail.com'
RETURNING id;
```

**IMPORTANT**: Copy the workspace `id` from the result!

---

#### Step 4: Link user to workspace

```sql
UPDATE public.users
SET workspace_id = 'PASTE-WORKSPACE-ID-HERE'
WHERE email = 'fanerlink@gmail.com';
```

Replace `PASTE-WORKSPACE-ID-HERE` with the workspace ID from Step 3.

---

#### Step 5: Verify

```sql
SELECT 
  u.id,
  u.email,
  u.role,
  w.name as workspace_name,
  u.workspace_id
FROM public.users u
LEFT JOIN public.workspaces w ON u.workspace_id = w.id
WHERE u.email = 'fanerlink@gmail.com';
```

**Rezilta Atann**:
```
role: super_admin
workspace_name: Faner Agency Admin
workspace_id: xxx-xxx-xxx
```

---

## 🎯 QUICK ACTION

### If fanerlink@gmail.com DOES NOT exist in auth.users:

**1. Register via app**:
```
http://localhost:3001/ht/auth/register

Full Name: Faner Agency Admin
Email: fanerlink@gmail.com
Password: (choose strong password)
Workspace: Faner Agency
```

**2. After registration, run this**:

```sql
UPDATE public.users
SET role = 'super_admin'
WHERE email = 'fanerlink@gmail.com';
```

---

### If fanerlink@gmail.com EXISTS in auth.users:

**Just run**: `scripts/create-super-admin-fixed.sql`

---

## 📊 Check Auth Users

```sql
-- See all users in auth
SELECT id, email, created_at, email_confirmed_at
FROM auth.users
ORDER BY created_at DESC;
```

---

**Use script: `scripts/create-super-admin-fixed.sql` for automatic setup!** ✅

