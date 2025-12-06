# 🔄 Fix: Redirect Loop - Dashboard Pa Chaje

## Pwoblèm Detekte

Lè w eseye login, ou pa ka rive nan dashboard. Server logs montre:
```
GET /ht/auth/login?redirect=%2Fht%2Fsuper-admin%2Fdashboard
```

Sa vle di:
- ✅ Login siksè
- ✅ System eseye redirect ou nan dashboard
- ❌ MEN middleware redirect ou tounen nan login
- 🔄 **Redirect loop!**

---

## 🔍 Kisa Ki Lakòz?

### Pwoblèm Posib:

1. **Cookies pa save** → Session pa persist
2. **Middleware check twò vit** → Session pa etabli ankò
3. **SSR vs Client mismatch** → Supabase client config

---

## ✅ SOLISYON 1: Fix Supabase Client (SSR)

Problem: W ap itilize client-side `supabase` nan yon "use client" page, men middleware bezwen server-side client.

### Fix Login Page:

Ranplase import Supabase ak SSR version:

```typescript
// ❌ AVAN (Client-side sèlman)
import { supabase } from '@shared/db/supabase';

// ✅ APRE (SSR compatible)
import { createBrowserClient } from '@supabase/ssr';

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
```

---

## ✅ SOLISYON 2: Fix Cookies (Recommended)

Use `@supabase/ssr` pou jere cookies kòrèkteman:

### File: `apps/frontend/lib/supabase-browser.ts`

```typescript
'use client';

import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

### Update Login Page:

```typescript
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';  // ✅ NEW
import { useI18n } from '../../../providers';

export default function LoginPage() {
  const supabase = createClient();  // ✅ NEW
  const { t } = useI18n();
  const router = useRouter();
  
  // ... rest of code
}
```

---

## ✅ SOLISYON 3: Simplify Redirect

Instead of using middleware check, redirect apre login siksè:

```typescript
const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  setError(null);

  try {
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) throw authError;

    if (data.user) {
      // Get user role
      const { data: userData } = await supabase
        .from('users')
        .select('role')
        .eq('id', data.user.id)
        .single();

      if (userData) {
        // ✅ Force reload pou middleware ka catch session
        if (userData.role === 'super_admin') {
          window.location.href = '/ht/super-admin/dashboard';  // ✅ Hard redirect
        } else {
          window.location.href = '/ht/client/dashboard';  // ✅ Hard redirect
        }
      }
    }
  } catch (err: any) {
    setError(err.message || 'Invalid credentials');
  } finally {
    setLoading(false);
  }
};
```

---

## ✅ SOLISYON 4: Wait for Session

Ajoute delay pou session etabli:

```typescript
if (userData) {
  const role = userData.role;
  
  // ✅ Wait 500ms pou session save
  await new Promise(resolve => setTimeout(resolve, 500));
  
  if (role === 'super_admin') {
    router.push('/ht/super-admin/dashboard');
  } else {
    router.push('/ht/client/dashboard');
  }
  
  // ✅ Force refresh pou middleware ka check
  router.refresh();
}
```

---

## 🔧 QUICK FIX (Pi Rapid)

Kreye fichye: `apps/frontend/lib/supabase-browser.ts`

```typescript
'use client';

import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

Apre sa update login page pou itilize sa.

---

## 🧪 TESTE APRE FIX

1. Refresh Chrome (Ctrl+Shift+R - hard refresh)
2. Login ankò
3. Tcheke si redirect fonksyone
4. Gade Console pou debug messages

---

## 📊 KI MESAJ OU DWE WÈ

### Login Success Flow:
```
🔍 Login attempt started... {email: "..."}
📡 Calling Supabase auth...
📨 Auth response: {data: true, error: undefined}
✅ User authenticated: xxx-xxx
🔍 Fetching user role...
👤 User role: super_admin
🔀 Redirecting to super-admin dashboard...
[REDIRECT]
📊 Super Admin Dashboard mounted
📊 Loading stats...
✅ Stats loading finished
```

---

**Mwen pral aplike fix ki pi senp la pou ou! ✅**

