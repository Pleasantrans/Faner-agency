# 🆕 Kreye Nouvo Kont - Guide Rapid

## Sitiyasyon

Ou te efase kont `admin@fanerlink.com`. Ann kreye yon nouvo kont kounye a!

---

## ✅ OPSYON 1: Via UI (Pi fasil - REKÒMANDE)

### Etap-pa-Etap:

1. **Ale nan paj enskripsyon**:
   ```
   http://localhost:3001/ht/auth/register
   ```

2. **Ranpli fòm lan**:
   ```
   Non konplè: Ou non
   Imèl: Fanerlink@gmail.com (oswa nenpòt email ou vle)
   Non ajans ou: Fanerlink Agency
   Modpas: FanerLink@2025
   Konfime modpas: FanerLink@2025
   ```

3. **Klike "Kreye kont"**

4. **Apre siksè**, ou ap redirije nan:
   ```
   http://localhost:3001/ht/client/dashboard
   ```

5. **Login info ou pou pi devan**:
   ```
   Email: Fanerlink@gmail.com
   Password: FanerLink@2025
   ```

---

## ✅ OPSYON 2: Via SQL (Pou Super Admin)

Si w vle kreye yon kont **super_admin** dirèkteman:

### Etap 1: Kreye Auth User

Nan Supabase SQL Editor:

```sql
-- Kreye user nan auth.users
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'fanerlink@gmail.com',  -- ⚠️ MODIFYE SI W VLE
  crypt('FanerLink@2025', gen_salt('bf')),  -- ⚠️ MODIFYE PASSWORD LA
  NOW(),  -- Konfime imedyatman
  NOW(),
  NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{}'::jsonb,
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
) RETURNING id, email;
```

**KOPYE ID LA!** (egzanp: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)

---

### Etap 2: Kreye Public User + Workspace

Ranplase `USER-ID-HERE` pa ID ou te kopye:

```sql
-- 1. Kreye user nan public.users
INSERT INTO public.users (
  id,
  email,
  full_name,
  role,
  created_at
) VALUES (
  'USER-ID-HERE',  -- ⚠️ RANPLASE PA ID OU KOPYE A
  'fanerlink@gmail.com',  -- ⚠️ Menm email
  'Faner Admin',  -- ⚠️ MODIFYE NON OU
  'super_admin',  -- 'super_admin' oswa 'user'
  NOW()
) RETURNING id, email, role;

-- 2. Kreye workspace
INSERT INTO public.workspaces (
  id,
  owner_user_id,
  name,
  created_at
) VALUES (
  gen_random_uuid(),
  'USER-ID-HERE',  -- ⚠️ Menm ID
  'Fanerlink Agency',  -- ⚠️ Non workspace ou
  NOW()
) RETURNING id, name;

-- KOPYE WORKSPACE ID LA TOU!

-- 3. Update user ak workspace_id
UPDATE public.users 
SET workspace_id = 'WORKSPACE-ID-HERE'  -- ⚠️ RANPLASE PA WORKSPACE ID
WHERE id = 'USER-ID-HERE';  -- ⚠️ RANPLASE PA USER ID

-- 4. Verifye tout bagay
SELECT 
  u.id,
  u.email,
  u.full_name,
  u.role,
  w.name as workspace_name,
  w.id as workspace_id
FROM public.users u
LEFT JOIN public.workspaces w ON u.workspace_id = w.id
WHERE u.email = 'fanerlink@gmail.com';  -- ⚠️ Email ou
```

---

## 🔑 LOGIN INFO NOUVO

Apre w kreye kont lan:

### Via UI (Opsyon 1):
```
Email: Fanerlink@gmail.com
Password: FanerLink@2025
Role: user (client)
```

### Via SQL (Opsyon 2):
```
Email: fanerlink@gmail.com
Password: FanerLink@2025
Role: super_admin oswa user (selon sa w te chwazi)
```

---

## 🧪 TESTE LOGIN

1. Ale nan: http://localhost:3001/ht/auth/login

2. Antre:
   ```
   Imèl: Fanerlink@gmail.com (oswa fanerlink@gmail.com)
   Modpas: FanerLink@2025
   ```

3. Klike "Antre"

4. **Si super_admin**: Redirije nan `/ht/super-admin/dashboard`  
   **Si user**: Redirije nan `/ht/client/dashboard`

---

## 📊 VERIFY DATABASE

Verifye kont ou kreye kòrèkteman:

```sql
-- Tcheke auth.users
SELECT 
  id,
  email,
  email_confirmed_at,
  created_at
FROM auth.users
WHERE email ILIKE '%fanerlink%'
ORDER BY created_at DESC;

-- Tcheke public.users + workspace
SELECT 
  u.id,
  u.email,
  u.full_name,
  u.role,
  u.workspace_id,
  w.name as workspace_name,
  w.owner_user_id
FROM public.users u
LEFT JOIN public.workspaces w ON u.workspace_id = w.id
WHERE u.email ILIKE '%fanerlink%'
ORDER BY u.created_at DESC;
```

**Rezilta Atann**:
```
✅ 1 row nan auth.users
✅ 1 row nan public.users
✅ workspace_id pa NULL
✅ role = 'user' oswa 'super_admin'
✅ email_confirmed_at pa NULL
```

---

## ⚠️ TROUBLESHOOTING

### Pwoblèm 1: "Email already exists"

**Solisyon**:
```sql
-- Efase user ansyen si li egziste toujou
DELETE FROM public.users WHERE email = 'fanerlink@gmail.com';
DELETE FROM auth.users WHERE email = 'fanerlink@gmail.com';

-- Apre sa re-run creation scripts yo
```

### Pwoblèm 2: "Invalid login credentials" apre creation

**Verifikasyon**:
```sql
-- Tcheke si email konfime
SELECT email, email_confirmed_at 
FROM auth.users 
WHERE email = 'fanerlink@gmail.com';

-- Si NULL, konfime li:
UPDATE auth.users 
SET email_confirmed_at = NOW()
WHERE email = 'fanerlink@gmail.com';
```

### Pwoblèm 3: "User not found in public.users"

**Solisyon**:
```sql
-- Get user ID from auth.users
SELECT id, email FROM auth.users 
WHERE email = 'fanerlink@gmail.com';

-- Kreye entry nan public.users
INSERT INTO public.users (id, email, full_name, role)
VALUES (
  'ID-FROM-ABOVE',  -- ⚠️ RANPLASE
  'fanerlink@gmail.com',
  'Faner Admin',
  'user'
);
```

---

## 🎯 REKÒMANDASYON

### Pou Development & Testing:
- ✅ Itilize **Opsyon 1 (Via UI)**
- ✅ Pi rapid ak pi senp
- ✅ Teste flow enskripsyon reyèl

### Pou Super Admin:
- ✅ Itilize **Opsyon 2 (Via SQL)**
- ✅ Pèmèt ou set `role = 'super_admin'` dirèkteman
- ✅ Pa bezwen manual elevation

---

## ✅ CHECKLIST

- [ ] Kont ansyen efase (`admin@fanerlink.com`)
- [ ] Nouvo kont kreye
- [ ] Email konfime
- [ ] Workspace kreye
- [ ] User link ak workspace
- [ ] Login teste
- [ ] Dashboard aksesib

---

## 🎉 APRE SIKSÈ

Kounye a ou ka:
1. ✅ Login san pwoblèm
2. ✅ Aksede dashboard ou
3. ✅ Eksplore features yo
4. ✅ Kreye pwodui, kontni, etc.

---

**Chwazi opsyon ki pi bon pou ou ak swiv etap yo! 🚀**

