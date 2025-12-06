# 🔍 Debug: Login Button Pa Mache

## Pwoblèm

Lè w klike sou bouton "Antre", anyen pa pase.

---

## 🧪 ETAP DEBUG

### Etap 1: Ouvè Console

1. **Nan Chrome**, prese **F12**
2. Klike sou tab **"Console"** 
3. Klike bouton **"Antre"** ankò
4. **Gade ki mesaj** ki afiche

---

## 🔍 MESAJ ÈRÈ KOMEN

### Èrè 1: "supabase is not defined"
**Lakòz**: Import Supabase pa mache

**Solisyon**:
```typescript
// Verifye import nan login/page.tsx
import { supabase } from '@shared/db/supabase';  // ✅
```

---

### Èrè 2: "Failed to fetch"
**Lakòz**: Pa ka konekte ak Supabase

**Solisyon**:
```powershell
# Verifye .env.local
cd "G:\Faner Agency AI\apps\frontend"
Get-Content .env.local
```

Dwe genyen:
```env
NEXT_PUBLIC_SUPABASE_URL=https://oykmqxbppoelsvvblemp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

---

### Èrè 3: "Invalid API key"
**Lakòz**: Supabase keys pa bon

**Solisyon**:
1. Ale nan Supabase → Settings → API
2. Kopye nouvo keys
3. Update `.env.local`
4. Redmarre server: `npm run dev`

---

### Èrè 4: "handleLogin is not a function"
**Lakòz**: Pwoblèm ak function definition

**Solisyon**: Verifye kòd la byen ekri

---

### Èrè 5: Pa gen mesaj èrè
**Lakòz**: JavaScript pa execute

**Solisyon**:
```javascript
// Teste nan Console Chrome:
console.log('Test');

// Si sa pa afiche, gen pwoblèm ak browser
```

---

## 🔧 FIX RAPID

### Test 1: Verifye Form Submission

Nan Console Chrome, tape:

```javascript
// Tcheke si form la egziste
document.querySelector('form');

// Tcheke si bouton la egziste  
document.querySelector('button[type="submit"]');

// Teste si event listener la attach
```

---

### Test 2: Verifye Supabase Connection

Nan Console Chrome:

```javascript
// Test connection
fetch('https://oykmqxbppoelsvvblemp.supabase.co/rest/v1/')
  .then(r => console.log('✅ Supabase reachable'))
  .catch(e => console.error('❌ Cannot reach Supabase:', e));
```

---

### Test 3: Manual Login Test

Nan Console Chrome:

```javascript
// Import Supabase (si disponib)
const testLogin = async () => {
  const email = 'fanerlink@gmail.com';
  const password = 'YOUR-PASSWORD';  // ⚠️ RANPLASE
  
  try {
    const response = await fetch('https://oykmqxbppoelsvvblemp.supabase.co/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': 'YOUR-ANON-KEY'  // ⚠️ Get from .env.local
      },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    console.log('Login response:', data);
  } catch (error) {
    console.error('Login error:', error);
  }
};

testLogin();
```

---

## 🛠️ FIX CODE

Si gen èrè nan kòd la, voici fix:

### Fix 1: Add Console Logs

```typescript
const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  console.log('🔍 Login started...');  // ✅ Add this
  console.log('Email:', email);  // ✅ Add this
  
  setLoading(true);
  setError(null);

  try {
    console.log('📡 Calling Supabase...');  // ✅ Add this
    
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    console.log('📨 Supabase response:', { data, authError });  // ✅ Add this

    if (authError) throw authError;

    if (data.user) {
      console.log('✅ Login successful, getting user role...');  // ✅ Add this
      
      const { data: userData } = await supabase
        .from('users')
        .select('role')
        .eq('id', data.user.id)
        .single();

      console.log('👤 User role:', userData?.role);  // ✅ Add this

      if (userData) {
        const role = userData.role;
        console.log('🔀 Redirecting based on role:', role);  // ✅ Add this
        
        if (role === 'super_admin') {
          router.push('/ht/super-admin/dashboard');
        } else {
          router.push('/ht/client/dashboard');
        }
      }
    }
  } catch (err: any) {
    console.error('❌ Login error:', err);  // ✅ Add this
    setError(err.message || 'Invalid credentials');
  } finally {
    setLoading(false);
  }
};
```

---

### Fix 2: Verify Button

```tsx
{/* Bouton submit */}
<button
  type="submit"  // ✅ IMPORTANT!
  disabled={loading}
  onClick={(e) => {
    console.log('🖱️ Button clicked!');  // ✅ Add for debug
  }}
  className="w-full bg-gradient-to-r from-purple-600 to-indigo-600..."
>
  {loading ? 'Chaje...' : 'Antre'}
</button>
```

---

### Fix 3: Verify Form

```tsx
<form onSubmit={handleLogin}>  {/* ✅ IMPORTANT! */}
  {/* Email input */}
  <input 
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
  />
  
  {/* Password input */}
  <input 
    type="password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
  />
  
  {/* Submit button */}
  <button type="submit">Antre</button>
</form>
```

---

## 📊 QUICK CHECKS

### ✅ Checklist:

- [ ] F12 pressed (DevTools open)
- [ ] Console tab selected
- [ ] Click "Antre" button
- [ ] See console messages
- [ ] Check for red error messages
- [ ] Check Network tab for failed requests

---

## 🎯 NEXT STEPS

### Si ou wè èrè nan Console:
1. **Kopye mesaj èrè a**
2. **Voye ban mwen**
3. **Mwen pral fikse li rapidman**

### Si pa gen èrè:
1. **Tcheke Network tab**
2. **Gade si gen request ki fail**
3. **Ban m screenshot**

---

## 🔧 TEMPORARY FIX

Si w bezwen login rapidman pandan debug:

```sql
-- Verifye password ou nan database
SELECT email FROM auth.users WHERE email = 'fanerlink@gmail.com';

-- Reset password pou test
UPDATE auth.users 
SET encrypted_password = crypt('Test@12345', gen_salt('bf'))
WHERE email = 'fanerlink@gmail.com';

-- Apre sa, teste login ak:
-- Email: fanerlink@gmail.com
-- Password: Test@12345
```

---

**Ouvè Console (F12) epi di m ki mesaj w wè! 🔍**

