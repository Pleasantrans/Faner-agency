# 🔐 Guide Konfigirasyon Super Admin

## Etap 1: Kreye Itilizatè nan Supabase Authentication

### 1.1 Ale nan Supabase Dashboard
1. Ouvè: https://oykmqxbppoelsvvblemp.supabase.co
2. Konekte avèk kont ou
3. Chwazi pwojè ou a

### 1.2 Kreye Nouvo Itilizatè
1. Klike sou **"Authentication"** nan men gòch
2. Klike sou **"Users"**
3. Klike sou **"Add user"** (bouton vèt an wo)
4. Ranpli fòmilè a:
   - **Email**: `admin@faneragency.com` (oswa email ou)
   - **Password**: Chwazi yon modpas solid (egz: `Admin@2025!Strong`)
   - **Auto Confirm User**: ✅ Tcheke
5. Klike **"Create User"**

### 1.3 Kopye User ID
Apre itilizatè a kreye:
1. Klike sou itilizatè a nan lis
2. **KOPYE** `User UID` (egzanp: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)
3. Kenbe li nan yon notepad

---

## Etap 2: Mete Role Super Admin (SQL Editor)

### 2.1 Modifye Script SQL
1. Ouvè fichye: `scripts/01-create-super-admin.sql`
2. Ranplase `your-email@example.com` pa email ou te itilize
3. Si ou gen User ID la, ranplase `auth.uid()` pa `'YOUR-USER-ID'`

**Oswa**, itilize script rapid sa a:

```sql
-- Kreye super admin
INSERT INTO public.users (
  id,
  email,
  full_name,
  role,
  created_at
) VALUES (
  'YOUR-USER-ID',  -- ⚠️ RANPLASE PA USER ID OU A
  'admin@faneragency.com',  -- ⚠️ RANPLASE PA EMAIL OU A
  'Super Admin',
  'super_admin',
  now()
);

-- Verifye
SELECT id, email, full_name, role 
FROM public.users 
WHERE email = 'admin@faneragency.com';
```

### 2.2 Egzekite Script
1. Nan Supabase Dashboard, ale nan **"SQL Editor"**
2. Klike **"New query"**
3. Kole script la (apre w te ranplase valè yo)
4. Klike **"Run"** (F5)
5. Tcheke rezilta - ou dwe wè itilizatè a avèk `role = 'super_admin'`

---

## Etap 3: Teste Koneksyon

### 3.1 Verifye Server Dev
Gade si server dev la ap mache:

```powershell
# Tcheke si server la ap mache
Get-Process | Where-Object {$_.ProcessName -like "*node*"}
```

Si li pa mache:
```powershell
cd "G:\Faner Agency AI"
npm run dev
```

### 3.2 Ouvè Aplikasyon an
1. Ouvè browser ou
2. Ale nan: **http://localhost:3000/ht/auth/login**
3. Antre:
   - **Email**: `admin@faneragency.com`
   - **Password**: Modpas ou te chwazi

### 3.3 Verifye Redirection
Apre login:
- ✅ Ou dwe redirije nan: `/ht/super-admin/dashboard`
- ✅ Ou dwe wè sidebar avèk menu Super Admin
- ✅ Ou dwe wè statistics global yo

---

## 🔍 Depistaj Pwoblèm (Troubleshooting)

### Pwoblèm 1: "Pa ka konekte"
**Siy**: Mesaj èrè nan fòm login

**Solisyon**:
```sql
-- Verifye si itilizatè a egziste
SELECT * FROM auth.users WHERE email = 'admin@faneragency.com';

-- Verifye si itilizatè a konfime
SELECT email, email_confirmed_at FROM auth.users 
WHERE email = 'admin@faneragency.com';
```

### Pwoblèm 2: "Redirije nan `/ht/client/dashboard` olye `/ht/super-admin/dashboard`"
**Siy**: Ou konekte men ou pa gen aksè super admin

**Solisyon**:
```sql
-- Verifye role
SELECT id, email, role FROM public.users 
WHERE email = 'admin@faneragency.com';

-- Si role pa 'super_admin', korije li
UPDATE public.users 
SET role = 'super_admin' 
WHERE email = 'admin@faneragency.com';
```

### Pwoblèm 3: "Page blanc oswa Error 500"
**Siy**: Server la krashe

**Solisyon**:
1. Tcheke terminal la pou wè èrè yo
2. Verifye `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://oykmqxbppoelsvvblemp.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJh...
   SUPABASE_SERVICE_ROLE_KEY=eyJh...
   ```
3. Redmarre server:
   ```powershell
   # Kanpe server (Ctrl+C)
   npm run dev
   ```

### Pwoblèm 4: "Middleware Error"
**Siy**: `Cannot read properties of null`

**Solisyon**:
```sql
-- Asire w ke itilizatè a gen yon entry nan public.users
SELECT u.id as auth_id, pu.id as user_id, pu.role
FROM auth.users u
LEFT JOIN public.users pu ON u.id = pu.id
WHERE u.email = 'admin@faneragency.com';

-- Si public.users pa gen entry, kreye li
INSERT INTO public.users (id, email, full_name, role)
SELECT id, email, raw_user_meta_data->>'full_name', 'super_admin'
FROM auth.users
WHERE email = 'admin@faneragency.com'
AND id NOT IN (SELECT id FROM public.users);
```

---

## ✅ Checklist Konplè

- [ ] **Etap 1.2**: Itilizatè kreye nan Supabase Auth
- [ ] **Etap 1.3**: User ID kopye
- [ ] **Etap 2.2**: Script SQL egzekite san èrè
- [ ] **Etap 2.2**: Verifye role = 'super_admin'
- [ ] **Etap 3.1**: Server dev ap mache
- [ ] **Etap 3.2**: Login siksè
- [ ] **Etap 3.3**: Redirije nan `/ht/super-admin/dashboard`
- [ ] **Etap 3.3**: Dashboard afiche avèk done yo

---

## 📝 Nòt Enpòtan

1. **Sekirite**: Pa pataje `SUPABASE_SERVICE_ROLE_KEY` avèk pèsonn
2. **Email**: Itilize yon email reyèl pou w ka resevwa notifikasyon
3. **Password**: Chwazi yon modpas solid (min 8 karaktè, majiskil, miniskil, chif, senbòl)
4. **Testing**: Teste nan mode inkognito tou pou asire w ke session yo ap jere kòrèkteman

---

## 🎯 Apre Konfigirasyon Reyisi

Kounye a ou ka:
1. ✅ Kreye lòt itilizatè (kliyans)
2. ✅ Jere workspace yo
3. ✅ Wè statistics global
4. ✅ Aksede tout fonksyonalite admin yo

**Pwochèn etap**: Kòmanse travay sou enplemantasyon AI Agents! 🚀

