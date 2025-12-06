# 🔧 Fix: Registration Error - RLS Policy Violation

## Pwoblèm

Lè w eseye kreye yon kont, w jwenn èrè sa:
```
new row violates row-level security policy for table "workspaces"
```

## Kisa ki Lakòz?

RLS (Row Level Security) policies yo te twò strict. Yo pa t pèmèt nouvo itilizatè kreye workspace yo pandan enskripsyon.

---

## ✅ SOLISYON

### Etap 1: Aplike Migration Nouvo

1. Ale nan Supabase Dashboard: https://oykmqxbppoelsvvblemp.supabase.co
2. Klike sou **"SQL Editor"**
3. Klike **"New query"**
4. Kole tout kontni fichye `supabase/migrations/004_fix_rls_registration.sql`
5. Klike **"Run"** (F5)

### Etap 2: Verifye Rezilta

Ou dwe wè mesaj sa yo:
```
✅ Total RLS policies active: 30+
✅ RLS policies properly configured
```

---

## 📋 SA KI TE CHANJE

### ❌ AVAN (Pwoblèm)

```sql
-- Policy twò jeneral ki bloke tout bagay
CREATE POLICY "workspace_access"
ON public.workspaces
USING (
  workspace_id = get_user_workspace_id() 
  OR is_user_super_admin() = true
);
```

**Pwoblèm**: Pandan enskripsyon, itilizatè pa gen `workspace_id` ankò, donk li pa ka kreye workspace!

### ✅ APRE (Solisyon)

```sql
-- Policy 1: Super Admin ka tout
CREATE POLICY "super_admin_full_access_workspaces"
ON public.workspaces
FOR ALL
USING (is_user_super_admin() = true);

-- Policy 2: Owner ka wè workspace li
CREATE POLICY "workspace_owner_read"
ON public.workspaces
FOR SELECT
USING (owner_user_id = auth.uid());

-- Policy 3: Authenticated user ka KREYE workspace (FIX!)
CREATE POLICY "workspace_insert_authenticated"
ON public.workspaces
FOR INSERT
WITH CHECK (owner_user_id = auth.uid());
```

**Amelyorasyon**: Kounye a, nenpòt authenticated user ka kreye yon workspace si `owner_user_id = auth.uid()`

---

## 🧪 TESTE ENSKRIPSYON

### Test 1: Nouvo Enskripsyon

1. Ale nan: http://localhost:3001/ht/auth/register
2. Ranpli fòm lan:
   - **Non konplè**: Ou non
   - **Imèl**: test2@fanerlink.com
   - **Non ajans ou**: Test Agency 2
   - **Modpas**: Test@123
   - **Konfime modpas**: Test@123
3. Klike **"Kreye kont"**

**Rezilta Atann**: ✅ Enskripsyon siksè, redireksyon nan `/ht/client/dashboard`

### Test 2: Verifye Database

Nan Supabase SQL Editor:

```sql
-- Tcheke nouvo itilizatè a
SELECT 
  u.id,
  u.email,
  u.full_name,
  u.role,
  w.name as workspace_name,
  w.id as workspace_id
FROM public.users u
LEFT JOIN public.workspaces w ON u.workspace_id = w.id
WHERE u.email = 'test2@fanerlink.com';
```

**Rezilta Atann**:
```
id: xxx-xxx-xxx
email: test2@fanerlink.com
full_name: Ou non
role: user
workspace_name: Test Agency 2
workspace_id: yyy-yyy-yyy
```

---

## 🔍 POLICIES NOUVO YO

### USERS Table
1. ✅ Super admin ka tout
2. ✅ User ka li pwòp done yo
3. ✅ User ka **KREYE** pwòp done yo (pou enskripsyon)
4. ✅ User ka modifye pwòp done yo

### WORKSPACES Table
1. ✅ Super admin ka tout
2. ✅ Owner ka li workspace li
3. ✅ Authenticated user ka **KREYE** workspace (pou enskripsyon)
4. ✅ Owner ka modifye workspace li
5. ✅ Members ka wè workspace yo

### Tout Lòt Tables
- ✅ Super admin: Full access
- ✅ Workspace members: Access based on `workspace_id`

---

## ⚠️ SI ANKÒ GEN PWOBLÈM

### Pwoblèm 1: "Permission denied"

**Solisyon**:
```sql
-- Reset tout policies
DROP POLICY IF EXISTS "workspace_access" ON public.workspaces CASCADE;
DROP POLICY IF EXISTS "user_access" ON public.users CASCADE;

-- Re-run migration 004
```

### Pwoblèm 2: "Function does not exist"

**Solisyon**:
```sql
-- Verifye functions yo
SELECT proname FROM pg_proc 
WHERE proname IN ('get_user_workspace_id', 'is_user_super_admin');

-- Si yo pa la, re-run migration 003
```

### Pwoblèm 3: "Still getting RLS error"

**Solisyon**:
```sql
-- Temporèman disable RLS pou teste (SÈLMAN pou dev!)
ALTER TABLE public.workspaces DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- Teste enskripsyon
-- Apre sa, re-enable:
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
```

---

## 📊 VERIFICATON COMPLÈTE

```sql
-- Verifye tout policies
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd as operation,
  CASE 
    WHEN roles = '{authenticated}' THEN 'Authenticated Users'
    ELSE roles::text
  END as who_can_use
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

**Ou dwe wè**:
- `users`: 4 policies (super_admin_full, users_read_own, users_insert_own, users_update_own)
- `workspaces`: 5 policies (super_admin_full, owner_read, insert_auth, owner_update, member_read)
- `products`: 2 policies (super_admin, workspace_access)
- Etc...

---

## ✅ APRE FIX LA

Kounye a ou ka:
1. ✅ Kreye nouvo kont san pwoblèm
2. ✅ Workspace kreye otomatikman
3. ✅ User associate ak workspace li
4. ✅ Login epi aksede dashboard
5. ✅ Kreye kontni, pwodui, etc.

---

## 🎯 REKAPITILASYON

| Avan | Apre |
|------|------|
| ❌ RLS bloke enskripsyon | ✅ RLS pèmèt enskripsyon |
| ❌ Workspace pa ka kreye | ✅ Workspace kreye otomatik |
| ❌ User bloke | ✅ User ka kreye kont |

---

**Kounye a w ka kreye kont ou! 🎉**

