# 🔐 Troubleshooting: Invalid Login Credentials

## Pwoblèm

Mesaj èrè: **"Invalid login credentials"**

---

## 🔍 Kisa Ki Lakòz?

Sa ka genyen **3 rezon**:

### 1. ❌ Email Pa Kòrèk
Ou ka te itilize yon lòt email pou kreye kont lan.

**Solisyon**:
- Tcheke ki email ou te itilize pandan enskripsyon
- Nan screenshot ou montre m anvan, ou te itilize: **admin@fanerlink.com**
- Men kounye a w ap eseye konekte ak: **Fanerlink@gmail.com**
- ⚠️ **Sa pa menm email!**

### 2. ❌ Password Pa Kòrèk
Modpas la pa match ak sa ki nan database.

**Solisyon**:
- Eseye sonje modpas ou te itilize
- Oswa klike sou "Ou bliye modpas ou?" pou reset li

### 3. ❌ Email Pa Konfime
Supabase mande konfime email anvan w ka login.

**Solisyon**:
- Tcheke inbox ou (ak spam folder)
- Oswa manual konfime nan Supabase Dashboard

---

## ✅ SOLISYON RAPID

### Opsyon 1: Itilize Email Kòrèk

Selon screenshot ou te montre m, ou te kreye kont ak:
```
Email: admin@fanerlink.com (PA Fanerlink@gmail.com!)
Password: (modpas ou te chwazi)
```

**Eseye login ak sa**:
1. Email: `admin@fanerlink.com`
2. Password: modpas ou sonje a

---

### Opsyon 2: Verifye nan Supabase

1. Ale nan: https://oykmqxbppoelsvvblemp.supabase.co
2. Klike **"Authentication"** → **"Users"**
3. Gade lis users yo
4. Tcheke ki email ki ekziste

**Sa ou ap wè**:
- Email konfime (✅ check mark)
- Oswa pa konfime ankò (⚠️ warning)

---

### Opsyon 3: Konfime Email Manual

Si email pa konfime:

#### A. Via Supabase Dashboard
1. Ale nan **Authentication** → **Users**
2. Jwenn user ou a
3. Klike sou email la
4. Klike **"Confirm email"**

#### B. Via SQL
```sql
-- Konfime email pou user
UPDATE auth.users 
SET email_confirmed_at = NOW()
WHERE email = 'admin@fanerlink.com';  -- ⚠️ RANPLASE PA EMAIL OU A
```

---

### Opsyon 4: Reset Password

Si w bliye modpas:

#### Via UI
1. Klike "Ou bliye modpas ou?"
2. Antre email ou
3. Tcheke inbox ou
4. Klike sou link nan email
5. Chwazi nouvo modpas

#### Via Supabase Dashboard
1. **Authentication** → **Users**
2. Jwenn user ou a
3. Klike **"Reset password"**
4. Oswa klike **"Send reset link"**

---

## 🧪 TESTE LOGIN

### Test 1: Verifye User Egziste

Nan Supabase SQL Editor:

```sql
-- Tcheke si user egziste
SELECT 
  id,
  email,
  email_confirmed_at,
  created_at,
  last_sign_in_at
FROM auth.users
WHERE email ILIKE 'admin@fanerlink.com';  -- ⚠️ RANPLASE

-- Tcheke nan public.users tou
SELECT 
  u.id,
  u.email,
  pu.full_name,
  pu.role,
  w.name as workspace_name
FROM auth.users u
LEFT JOIN public.users pu ON u.id = pu.id
LEFT JOIN public.workspaces w ON pu.workspace_id = w.id
WHERE u.email ILIKE 'admin@fanerlink.com';  -- ⚠️ RANPLASE
```

**Rezilta Atann**:
```
id: xxx-xxx-xxx
email: admin@fanerlink.com
email_confirmed_at: 2025-12-05 ... (oswa NULL si pa konfime)
created_at: 2025-12-05 ...
```

---

### Test 2: Teste Login Kòm Nouvo User

Si email pa egziste, kreye yon nouvo kont:

1. Ale nan: http://localhost:3001/ht/auth/register
2. Itilize nouvo email (pa menm ak anvan):
   ```
   Email: test@fanerlink.com
   Password: Test@12345
   ```
3. Apre enskripsyon siksè, login avèk menm credentials

---

## 🔑 PASSWORD RULES

Asire w ke password ou respekte règ sa yo:
- ✅ Minimum 6 karaktè (pi bon: 8+)
- ✅ Gen lèt majiskil ak miniskil
- ✅ Gen chif
- ✅ Gen senbòl espesyal (@, #, $, etc.)

**Egzanp bon password**:
- `Admin@2025`
- `Faner#Link123`
- `Test@12345`

---

## 🆘 SI ANKÒ PA MACHE

### Debug Mode: Tcheke Console Logs

1. Ouvè paj login: http://localhost:3001/ht/auth/login
2. Prese **F12** pou ouvè DevTools
3. Ale nan **Console** tab
4. Eseye login
5. Gade ki èrè ki afiche

**Si ou wè**:
- `AuthApiError: Invalid login credentials` → Email/password pa match
- `Network error` → Pwoblèm koneksyon
- `Email not confirmed` → Bezwen konfime email

---

### Kreye Nouvo Account Manuèlman (SQL)

Si tout bagay echwe, kreye account manuèlman:

```sql
-- 1. Kreye user nan auth.users
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  raw_user_meta_data
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'mynewaccount@fanerlink.com',  -- ⚠️ RANPLASE
  crypt('MyPassword@123', gen_salt('bf')),  -- ⚠️ RANPLASE
  NOW(),  -- Konfime imedyatman
  NOW(),
  NOW(),
  '',
  '{"provider": "email", "providers": ["email"]}'::jsonb
) RETURNING id;

-- 2. Kopye ID la epi kreye entry nan public.users
-- Ranplase USER-ID-HERE pa ID ou jwenn
INSERT INTO public.users (id, email, full_name, role)
VALUES (
  'USER-ID-HERE',  -- ⚠️ RANPLASE
  'mynewaccount@fanerlink.com',  -- ⚠️ RANPLASE
  'My Name',  -- ⚠️ RANPLASE
  'user'
);

-- 3. Kreye workspace
INSERT INTO public.workspaces (owner_user_id, name)
VALUES (
  'USER-ID-HERE',  -- ⚠️ RANPLASE
  'My Workspace'  -- ⚠️ RANPLASE
) RETURNING id;

-- 4. Update user ak workspace_id
UPDATE public.users 
SET workspace_id = 'WORKSPACE-ID-HERE'  -- ⚠️ RANPLASE
WHERE id = 'USER-ID-HERE';  -- ⚠️ RANPLASE
```

Apre sa, login ak:
- Email: `mynewaccount@fanerlink.com`
- Password: `MyPassword@123`

---

## ✅ CHECKLIST DEPISTAJ

- [ ] Email kòrèk (tcheke lèt majiskil/miniskil)
- [ ] Password kòrèk (sonje modpas ou te itilize)
- [ ] Email konfime (tcheke inbox oswa Supabase)
- [ ] User egziste nan auth.users
- [ ] User egziste nan public.users
- [ ] Workspace kreye pou user
- [ ] Server dev ap mache (localhost:3001)
- [ ] Supabase konekte (tcheke .env.local)
- [ ] DevTools pa montre network errors

---

## 📊 COMMON SCENARIOS

| Pwoblèm | Solisyon |
|---------|----------|
| "Invalid credentials" | Tcheke email + password |
| "Email not confirmed" | Konfime nan Supabase Dashboard |
| "User not found" | Kreye nouvo kont oswa SQL INSERT |
| "Network error" | Verifye server + Supabase koneksyon |
| "Password too weak" | Itilize password solid (8+ chars) |

---

## 🎯 PWOCHÈN ETAP

Apre w login siksè:

1. ✅ W ap redirije nan `/ht/client/dashboard`
2. ✅ Ou ap wè workspace ou
3. ✅ Ou ka eksplore features yo
4. ⏭️ Kreye super admin pou aksede admin features

---

**Bon chans! Si sa pa mache, ban mwen konnen ki mesaj èrè w ap jwenn! 🚀**

