# 🔐 Verification Environment Variables (.env.local)

## Pwoblèm

Dashboard pa chaje - pwoblèm ka nan `.env.local`

---

## ✅ TCHEKE SI .ENV.LOCAL EGZISTE

### Lokasyon Kòrèk:
```
G:\Faner Agency AI\apps\frontend\.env.local
```

### Verifye:
```powershell
Test-Path "G:\Faner Agency AI\apps\frontend\.env.local"
```

**Rezilta Atann**: `True` ✅

---

## 🔑 SA KI DWE GENYEN NAN .ENV.LOCAL

### Template Konplè:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://oykmqxbppoelsvvblemp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Optional - OpenAI (pou AI features)
OPENAI_API_KEY=sk-proj-...
OPENAI_MODEL=gpt-4-turbo-preview
```

---

## 🔍 JWENN BON KEYS NAN SUPABASE

### Etap 1: Ale nan Supabase Dashboard
1. Ouvè: https://oykmqxbppoelsvvblemp.supabase.co
2. Klike **"Settings"** (icon config an ba agòch)
3. Klike **"API"**

### Etap 2: Kopye Keys
Ou ap wè:

#### 📍 Project URL
```
URL: https://oykmqxbppoelsvvblemp.supabase.co
```
Kopye sa epi mete li kòm `NEXT_PUBLIC_SUPABASE_URL`

#### 📍 API Keys

##### 1. anon / public key
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI...
```
Kopye sa epi mete li kòm `NEXT_PUBLIC_SUPABASE_ANON_KEY`

##### 2. service_role key (🔒 Secret!)
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI...
```
Kopye sa epi mete li kòm `SUPABASE_SERVICE_ROLE_KEY`

⚠️ **PA PATAJE KEY SA!** Li bay full access nan database!

---

## 📝 KREYE .ENV.LOCAL SI LI PA EGZISTE

### Via PowerShell:

```powershell
cd "G:\Faner Agency AI\apps\frontend"

# Kreye fichye
New-Item -Path ".env.local" -ItemType File -Force

# Ouvè nan notepad
notepad .env.local
```

### Kole sa nan notepad:

```env
NEXT_PUBLIC_SUPABASE_URL=https://oykmqxbppoelsvvblemp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=COPY-FROM-SUPABASE-DASHBOARD
SUPABASE_SERVICE_ROLE_KEY=COPY-FROM-SUPABASE-DASHBOARD
```

### Ranplase:
- `COPY-FROM-SUPABASE-DASHBOARD` pa real keys ou jwenn nan Supabase

### Save epi fèmen notepad

---

## 🔄 REDMARRE SERVER

**ENPÒTAN**: Apre w change `.env.local`, redmarre server!

```powershell
# Kanpe server (nan terminal 4, prese Ctrl+C)
# Apre sa:
npm run dev
```

---

## ✅ VERIFYE KEYS BON

### Test 1: Tcheke Format

Keys dwe kòmanse ak:
```
NEXT_PUBLIC_SUPABASE_URL: https://
NEXT_PUBLIC_SUPABASE_ANON_KEY: eyJ...
SUPABASE_SERVICE_ROLE_KEY: eyJ...
```

### Test 2: Tcheke Length

- URL: ~45 characters
- ANON_KEY: ~200-300 characters
- SERVICE_ROLE_KEY: ~200-300 characters

### Test 3: Test Connection

Nan browser Console:

```javascript
// Test si env vars disponib
console.log('URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log('Key exists:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
```

---

## 🧪 TESTE KONEKSYON

Apre w konfigire `.env.local`:

```powershell
# Redmarre server
cd "G:\Faner Agency AI"
npm run dev
```

Apre sa:
1. Refresh Chrome
2. Login
3. Dashboard dwe chaje! ✅

---

## 📋 COMMON ERRORS

### Èrè 1: "Invalid API key"
```
❌ Lakòz: Key pa bon oswa expired
✅ Solisyon: Re-kopye keys nan Supabase Dashboard
```

### Èrè 2: "Failed to fetch"
```
❌ Lakòz: URL pa kòrèk
✅ Solisyon: Verifye URL = https://oykmqxbppoelsvvblemp.supabase.co
```

### Èrè 3: "Unauthorized"
```
❌ Lakòz: Anon key pa match ak URL
✅ Solisyon: Asire w ke key la soti nan menm pwojè
```

---

## 🎯 VERIFICATION CHECKLIST

- [ ] `.env.local` egziste nan `apps/frontend/`
- [ ] `NEXT_PUBLIC_SUPABASE_URL` set
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` set
- [ ] `SUPABASE_SERVICE_ROLE_KEY` set (optional)
- [ ] Keys kopye kòrèkteman (san espas extra)
- [ ] Server redmarre apre change
- [ ] Browser refresh apre server restart
- [ ] Login teste
- [ ] Dashboard chaje

---

## 🔑 QUICK REFERENCE

### Supabase Dashboard:
```
https://oykmqxbppoelsvvblemp.supabase.co
→ Settings → API
```

### File Location:
```
G:\Faner Agency AI\apps\frontend\.env.local
```

### Server Restart:
```powershell
# Ctrl+C pou kanpe
npm run dev  # Lance ankò
```

---

**Tcheke .env.local ou epi di m si keys yo la! 🔍**

