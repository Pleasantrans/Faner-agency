# ✅ Bon Valè pou .env.local

## ⚠️ PWOBLÈM DETEKTE

Ou gen **MOVE URL** nan `.env.local`!

### ❌ Ou genyen:
```env
NEXT_PUBLIC_SUPABASE_URL=https://ioeyzpgozkuu...
```

### ✅ Li dwe:
```env
NEXT_PUBLIC_SUPABASE_URL=https://oykmqxbppoelsvvblemp.supabase.co
```

---

## 🔧 KOREKSYON

### Opsyon 1: Via Notepad (Ouvè deja)

1. Notepad dwe ouvè kounye a
2. **Jwenn liy**: `NEXT_PUBLIC_SUPABASE_URL=...`
3. **Ranplase** pa: `https://oykmqxbppoelsvvblemp.supabase.co`
4. **Save** (Ctrl+S)
5. **Fèmen** notepad

---

### Opsyon 2: Kreye Nouvo (Si Notepad pa ouvè)

Kreye fichye: `apps/frontend/.env.local`

**Kontni KONPLÈ**:

```env
# ============================================================================
# FANER AGENCY - Supabase Configuration
# ============================================================================
# Jwenn valè sa yo nan: https://oykmqxbppoelsvvblemp.supabase.co
# Settings → API
# ============================================================================

# Project URL
NEXT_PUBLIC_SUPABASE_URL=https://oykmqxbppoelsvvblemp.supabase.co

# Anon/Public Key (pou client-side)
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im95a21xeGJwcG9lbHN2dmJsZW1wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzM0MDk1MzAsImV4cCI6MjA0ODk4NTUzMH0.YOUR-ACTUAL-KEY-HERE

# Service Role Key (pou server-side, KEEP SECRET!)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im95a21xeGJwcG9lbHN2dmJsZW1wIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTczMzQwOTUzMCwiZXhwIjoyMDQ4OTg1NTMwfQ.YOUR-ACTUAL-KEY-HERE

# ============================================================================
# OpenAI Configuration (Optional - pou AI features)
# ============================================================================
# OPENAI_API_KEY=sk-proj-...
# OPENAI_MODEL=gpt-4-turbo-preview
```

---

## 📍 JWENN REAL KEYS

### Etap 1: Ale nan Supabase
1. URL: https://oykmqxbppoelsvvblemp.supabase.co
2. Login
3. Settings → API

### Etap 2: Kopye Keys

Ou ap wè 2 keys:

#### 🔓 anon (public) key
```
Key Type: anon
Key Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
**Kopye sa** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

#### 🔒 service_role key  
```
Key Type: service_role
Key Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
⚠️ This key has the ability to bypass Row Level Security
```
**Kopye sa** → `SUPABASE_SERVICE_ROLE_KEY`

---

## 🔄 APRE KOREKSYON

### 1. Redmarre Server

```powershell
# Nan terminal kote server ap mache:
# Prese Ctrl+C pou kanpe li

# Apre sa lance ankò:
npm run dev
```

### 2. Hard Refresh Browser

```
Ctrl + Shift + R
(oswa Shift + F5)
```

### 3. Teste Login

```
1. Ale nan: http://localhost:3001/ht/auth/login
2. Login: fanerlink@gmail.com
3. Dashboard dwe chaje! ✅
```

---

## 🧪 VERIFYE APRE FIX

### Nan Browser Console:

```javascript
// Tcheke si vars yo load
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
// Dwe afiche: https://oykmqxbppoelsvvblemp.supabase.co

console.log('Has Key:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
// Dwe afiche: true
```

### Nan Terminal Logs:

Ou dwe wè:
```
- Environments: .env.local ✅
✓ Starting...
✓ Ready in Xs
```

---

## 📋 CHECKLIST

- [ ] `.env.local` egziste
- [ ] URL = `https://oykmqxbppoelsvvblemp.supabase.co` ✅
- [ ] ANON_KEY kopye kòrèkteman
- [ ] SERVICE_ROLE_KEY kopye kòrèkteman
- [ ] Pa gen espas extra
- [ ] Pa gen guillemets (' oswa ")
- [ ] Server redmarre
- [ ] Browser refresh
- [ ] Login teste
- [ ] Dashboard chaje

---

## 🎯 TEMPLATE FINAL

Copy/paste sa dirèkteman:

```env
NEXT_PUBLIC_SUPABASE_URL=https://oykmqxbppoelsvvblemp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im95a21xeGJwcG9lbHN2dmJsZW1wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzM0MDk1MzAsImV4cCI6MjA0ODk4NTUzMH0.PASTE-YOUR-REAL-ANON-KEY-HERE
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im95a21xeGJwcG9lbHN2dmJsZW1wIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTczMzQwOTUzMCwiZXhwIjoyMDQ4OTg1NTMwfQ.PASTE-YOUR-REAL-SERVICE-ROLE-KEY-HERE
```

⚠️ **Ranplase** `PASTE-YOUR-REAL-...-HERE` pa real keys ou!

---

**Korije URL la epi redmarre server! 🚀**

