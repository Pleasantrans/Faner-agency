# 🔗 Test Koneksyon Frontend ↔ Backend

## Status Aktuel

### ✅ Server Dev
- **Status**: Ap mache
- **URL**: http://localhost:3001
- **Port**: 3001 (3000 te okipe)
- **Konpilasyon**: ✅ Siksè
  - Middleware: ✅ Compiled
  - Login page (HT): ✅ Compiled
  - Register page: ✅ Compiled

### ✅ Konfigirasyon Detekte
- **Environment**: `.env.local` detekte
- **Supabase Client**: Konfigire
- **Dependencies**: Tout enstale

---

## 🧪 Test Koneksyon

### Test 1: Verifye Environment Variables

Tcheke si variables yo prezans:

```powershell
# Nan terminal
cd "G:\Faner Agency AI\apps\frontend"
Get-Content .env.local | Select-String "SUPABASE"
```

**Sa ou dwe wè**:
```
NEXT_PUBLIC_SUPABASE_URL=https://oykmqxbppoelsvvblemp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### Test 2: Teste Login Page

1. Ouvè browser ou
2. Ale nan: **http://localhost:3001/ht/auth/login**
3. Gade DevTools (F12) → Console
4. Tcheke si gen èrè koneksyon

**Si pa gen èrè**: ✅ Frontend konekte avèk Supabase!

### Test 3: Teste API Response

Ouvè DevTools (F12) → Network tab, epi:

1. Ranpli fòm login avèk nenpòt email/password
2. Klike "Antre"
3. Gade si ou wè request yo:
   - `auth/v1/token` → Supabase Auth
   - `rest/v1/users` → Supabase Database

**Si ou wè request yo**: ✅ API calls ap travay!

---

## 🔍 Verifye Koneksyon Database

### SQL Test nan Supabase

1. Ale nan: https://oykmqxbppoelsvvblemp.supabase.co
2. **SQL Editor** → New query
3. Egzekite:

```sql
-- Test koneksyon
SELECT 
  current_database() as database,
  current_user as user,
  version() as postgres_version;

-- Test si tables yo egziste
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('users', 'workspaces', 'content_library', 'posts_scheduled');

-- Test si extensions yo aktive
SELECT extname, extversion 
FROM pg_extension 
WHERE extname IN ('uuid-ossp', 'vector', 'pgcrypto');
```

**Rezilta atann**:
- ✅ Database: `postgres`
- ✅ 4+ tables jwenn
- ✅ 3 extensions aktive

---

## 🧪 Test Konplè (End-to-End)

### Etap 1: Kreye Test User

Nan Supabase SQL Editor:

```sql
-- Kreye yon test user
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
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'test@faneragency.com',
  crypt('Test@123', gen_salt('bf')),
  now(),
  now(),
  now(),
  '',
  '',
  '',
  ''
) RETURNING id;

-- Kopye ID la, apre sa kreye entry nan public.users
-- Ranplase 'USER-ID-COPIED' pa ID reyèl la
INSERT INTO public.users (id, email, full_name, role)
VALUES (
  'USER-ID-COPIED',  -- ⚠️ RANPLASE
  'test@faneragency.com',
  'Test User',
  'user'  -- oswa 'super_admin' pou test admin
);

-- Kreye workspace pou user la
INSERT INTO public.workspaces (owner_user_id, name)
VALUES (
  'USER-ID-COPIED',  -- ⚠️ RANPLASE
  'Test Workspace'
) RETURNING id;

-- Update user ak workspace_id
-- Ranplase 'WORKSPACE-ID' pa ID workspace la
UPDATE public.users 
SET workspace_id = 'WORKSPACE-ID'  -- ⚠️ RANPLASE
WHERE id = 'USER-ID-COPIED';  -- ⚠️ RANPLASE
```

### Etap 2: Teste Login

1. Ale nan: http://localhost:3001/ht/auth/login
2. Antre:
   - Email: `test@faneragency.com`
   - Password: `Test@123`
3. Klike "Antre"

**Rezilta Atann**:
- ✅ Login siksè
- ✅ Redireksyon nan `/ht/client/dashboard`
- ✅ Dashboard afiche

### Etap 3: Teste Dashboard Data

Apre login, gade DevTools Console:

```javascript
// Nan browser console
// Tcheke session
JSON.parse(localStorage.getItem('sb-oykmqxbppoelsvvblemp-auth-token'))
```

Si ou wè yon token: ✅ Session aktif!

---

## 🚨 Depistaj Pwoblèm

### Pwoblèm 1: "Failed to fetch"
**Mesaj**: Wont nan paj oswa "Failed to fetch" nan console

**Solisyon**:
```powershell
# Verifye si server la ap mache
Get-Process | Where-Object {$_.ProcessName -like "*node*"}

# Si li pa mache, lanse l
cd "G:\Faner Agency AI"
npm run dev
```

### Pwoblèm 2: "Invalid API key"
**Mesaj**: Èrè Authentication nan console

**Solisyon**:
```powershell
# Verifye .env.local
cd "G:\Faner Agency AI\apps\frontend"
Get-Content .env.local

# Si keys yo pa bon, jwenn yo nan Supabase:
# 1. Ale nan Settings → API
# 2. Kopye:
#    - Project URL
#    - anon/public key
#    - service_role key (secret)
```

### Pwoblèm 3: "Row Level Security"
**Mesaj**: Nou pa ka li/ekri data

**Solisyon**:
```sql
-- Verifye RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public';

-- Si pa gen policies, re-run migration
-- Fichye: supabase/migrations/003_clean_and_recreate.sql
```

### Pwoblèm 4: "CORS Error"
**Mesaj**: CORS policy error

**Solisyon**:
1. Ale nan Supabase → Settings → API
2. Verifye **Allowed Origins** gen `http://localhost:3001`
3. Ajoute li si li pa la

---

## ✅ Checklist Koneksyon

- [ ] **Server dev** ap mache (localhost:3001)
- [ ] **Environment vars** konfigire (.env.local)
- [ ] **Login page** chaje san èrè
- [ ] **DevTools Network** montre requests Supabase
- [ ] **Database tables** egziste (users, workspaces, etc.)
- [ ] **RLS policies** aktive
- [ ] **Test user** kreye
- [ ] **Login test** siksè
- [ ] **Dashboard** afiche apre login

---

## 🎯 Verification Script

Kopi/kole script sa nan Supabase SQL Editor pou verifye tout bagay:

```sql
-- VERIFICATION COMPLÈTE
DO $$
DECLARE
  result_text TEXT := '';
BEGIN
  -- Check database
  result_text := result_text || E'\n✅ DATABASE: ' || current_database();
  
  -- Check tables
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users') THEN
    result_text := result_text || E'\n✅ TABLE users exists';
  ELSE
    result_text := result_text || E'\n❌ TABLE users missing';
  END IF;
  
  -- Check extensions
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
    result_text := result_text || E'\n✅ EXTENSION vector active';
  ELSE
    result_text := result_text || E'\n❌ EXTENSION vector missing';
  END IF;
  
  -- Check RLS
  IF EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'users') THEN
    result_text := result_text || E'\n✅ RLS policies configured';
  ELSE
    result_text := result_text || E'\n⚠️  RLS policies missing';
  END IF;
  
  -- Check functions
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'get_user_workspace_id') THEN
    result_text := result_text || E'\n✅ Helper functions exist';
  ELSE
    result_text := result_text || E'\n❌ Helper functions missing';
  END IF;
  
  RAISE NOTICE '%', result_text;
END $$;
```

---

## 🎉 Si Tout Test Pase

**Felisitasyon!** Frontend ou konekte avèk backend. Ou ka:

1. ✅ Kreye itilizatè
2. ✅ Login/Logout
3. ✅ Aksede dashboards
4. ✅ Li/ekri nan database
5. ✅ Kòmanse enplemante features

**Pwochèn Etap**: Kreye super admin ak swiv GUIDE_CONFIGURATION_SUPER_ADMIN.md

