# 🔑 Configure Super Admin - fanerlink@gmail.com

## Guide Rapid pou Mete yon Kont kòm Super Admin

---

## 🚀 ETAP RAPID (2 Minutes)

### **Etap 1**: Ale nan Supabase SQL Editor

1. Ouvè: https://oykmqxbppoelsvvblemp.supabase.co
2. Klike **"SQL Editor"**
3. Klike **"New query"**

---

### **Etap 2**: Run Script Super Admin

1. **Ouvè fichye**: `SET_SUPER_ADMIN.sql`
2. **Kole TOUT kontni** nan SQL Editor
3. **Run** li (F5 oswa klike "Run")

---

### **Etap 3**: Verifye Rezilta

Ou dwe wè mesaj sa yo:

```
========================================
CONFIGURATION SUPER ADMIN
Email: fanerlink@gmail.com
========================================
✅ User ID: xxx-xxx-xxx
✅ Email confirmed
✅ User role set to SUPER_ADMIN
✅ Workspace ID: yyy-yyy-yyy
✅ User linked to workspace
========================================
🎉 SUPER ADMIN CONFIGURATION COMPLETE!
========================================
Email: fanerlink@gmail.com
Role: SUPER_ADMIN
User ID: xxx-xxx-xxx
Workspace ID: yyy-yyy-yyy
========================================

🔐 LOGIN INFO:
URL: http://localhost:3001/ht/auth/login
Email: fanerlink@gmail.com
Password: (ou modpas)
Redirect: /ht/super-admin/dashboard
========================================
```

---

## 🎯 TESTE LOGIN KÒM SUPER ADMIN

### **Etap 1**: Login

1. Ale nan: http://localhost:3001/ht/auth/login
2. Antre:
   ```
   Email: fanerlink@gmail.com
   Password: (ou modpas)
   ```
3. Klike "Antre"

### **Etap 2**: Verifye Redirection

Apre login siksè, ou dwe:
- ✅ Redirije nan: `/ht/super-admin/dashboard` (PA `/ht/client/dashboard`)
- ✅ Wè sidebar avèk menu Super Admin
- ✅ Wè statistics global (tout clients, MRR, etc.)

---

## 📊 KISA SUPER ADMIN KA FÈ

### Aksè Konplè:

1. **Super Admin Dashboard** (`/ht/super-admin/dashboard`)
   - Wè tout kliyans
   - Statistics global
   - Charts ak analytics

2. **Tenants Management** (`/ht/super-admin/tenants`)
   - Jere tout workspaces
   - Wè enfòmasyon kliyans
   - Add/edit/delete workspaces

3. **Billing** (`/ht/super-admin/billing`)
   - Jere subscription yo
   - Wè payment history
   - Manage plans

4. **Settings** (`/ht/super-admin/settings`)
   - Global settings
   - API keys
   - Integrations

5. **Aksède Tout Database**
   - RLS policies pèmèt super admin wè TOUT data
   - Tout workspaces
   - Tout users

---

## 🔐 DIFFERENCE SUPER ADMIN vs USER

| Feature | Super Admin 🔑 | User 👤 |
|---------|----------------|---------|
| Dashboard | `/super-admin/dashboard` | `/client/dashboard` |
| Wè tout workspaces | ✅ Wi | ❌ Non (sèlman pa yo) |
| Jere clients | ✅ Wi | ❌ Non |
| Global settings | ✅ Wi | ❌ Non |
| Billing management | ✅ Wi | ❌ Non |
| Analytics global | ✅ Wi | ❌ Non (sèlman workspace yo) |
| RLS access | ✅ Full access | ⚠️ Workspace only |

---

## 🧪 VERIFICATION MANUAL

Si w vle verifye manuèlman:

```sql
-- Tcheke role
SELECT 
  email,
  role,
  CASE 
    WHEN role = 'super_admin' THEN '✅ SUPER ADMIN'
    WHEN role = 'admin' THEN '👔 ADMIN'
    WHEN role = 'user' THEN '👤 USER'
    ELSE '❓ ' || role
  END as role_display
FROM public.users
WHERE email = 'fanerlink@gmail.com';
```

**Rezilta Atann**:
```
email: fanerlink@gmail.com
role: super_admin
role_display: ✅ SUPER ADMIN
```

---

## 📝 CHANGE ROLE MANUAL (Si Bezwen)

Si w bezwen chanje role apre:

### Mete kòm Super Admin:
```sql
UPDATE public.users 
SET role = 'super_admin',
    updated_at = NOW()
WHERE email = 'fanerlink@gmail.com';
```

### Mete kòm User Regular:
```sql
UPDATE public.users 
SET role = 'user',
    updated_at = NOW()
WHERE email = 'fanerlink@gmail.com';
```

### Mete kòm Admin:
```sql
UPDATE public.users 
SET role = 'admin',
    updated_at = NOW()
WHERE email = 'fanerlink@gmail.com';
```

---

## ⚠️ SI GEN PWOBLÈM

### Pwoblèm 1: "Still redirecting to /client/dashboard"

**Solisyon**:
```sql
-- Verifye role
SELECT email, role FROM public.users 
WHERE email = 'fanerlink@gmail.com';

-- Si role pa 'super_admin', update li
UPDATE public.users 
SET role = 'super_admin'
WHERE email = 'fanerlink@gmail.com';

-- Logout epi re-login
```

### Pwoblèm 2: "Cannot access super-admin pages"

**Solisyon**:
1. Logout konpletman
2. Clear browser cache
3. Re-login
4. Middleware ap tcheke role nouvo

### Pwoblèm 3: "User not found"

**Solisyon**:
```sql
-- Kreye user si li pa egziste
INSERT INTO public.users (id, email, full_name, role)
SELECT id, email, 'Super Admin', 'super_admin'
FROM auth.users
WHERE email = 'fanerlink@gmail.com'
AND id NOT IN (SELECT id FROM public.users);
```

---

## ✅ CHECKLIST FINAL

- [ ] Script `SET_SUPER_ADMIN.sql` egzekite
- [ ] Mesaj "CONFIGURATION COMPLETE" afiche
- [ ] Role = 'super_admin' nan database
- [ ] Email konfime
- [ ] Workspace link
- [ ] Login teste
- [ ] Redirection nan `/ht/super-admin/dashboard` ✅
- [ ] Super admin menu visible nan sidebar
- [ ] Global statistics afiche

---

## 🎉 APRE SIKSÈ

Kounye a ou se **SUPER ADMIN**! Ou ka:

1. ✅ Jere tout kliyans
2. ✅ Wè statistics global
3. ✅ Aksede tout workspaces
4. ✅ Configure global settings
5. ✅ Manage billing
6. ✅ Administre tout sistèm nan

---

## 📚 DOCUMENTATION REFERANS

- **Middleware**: `apps/frontend/middleware.ts` (check role)
- **Super Admin Dashboard**: `apps/frontend/app/ht/super-admin/dashboard/page.tsx`
- **RLS Policies**: `supabase/migrations/004_fix_rls_registration.sql`

---

**Ou prè pou administre FANER AGENCY! 🚀🔑**

