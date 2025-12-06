# ⚡ QUICK START - FANER AGENCY

**Updated**: December 6, 2024

---

## 🚀 LANSE PLATFÒM NAN

### 1. **Start Development Server**

```bash
cd "G:\Faner Agency AI\apps\frontend"
npm run dev
```

**Server URL**: `http://localhost:3002`

---

## 🌐 PAGES DISPONIB

### **Public Pages:**
```
Landing:     http://localhost:3002/ht
Login:       http://localhost:3002/ht/auth/login
Register:    http://localhost:3002/ht/auth/register
```

### **Dashboards (Login Required):**
```
Super Admin: http://localhost:3002/ht/super-admin/dashboard
Admin:       http://localhost:3002/ht/admin/dashboard
Client:      http://localhost:3002/ht/client/dashboard
```

---

## 👤 TEST ACCOUNTS

### **Super Admin:**
```
Email:    fanerlink@gmail.com
Password: [Your Password]
Role:     super_admin
Access:   Full platform control
```

### **Create New User:**
1. Go to: `http://localhost:3002/ht/auth/register`
2. Fill form (auto-setup via DB trigger)
3. Login at: `http://localhost:3002/ht/auth/login`

---

## 🗄️ SUPABASE

### **Project URL:**
```
https://ioeyzpgozkuusbrhfpyp.supabase.co
```

### **Database Tables:**
```
✅ auth.users          (Supabase Auth)
✅ public.users        (User profiles)
✅ public.workspaces   (Multi-tenant)
✅ public.products
✅ public.content_library
✅ public.funnels
✅ public.leads
... etc
```

### **Auto Setup Trigger:**
```sql
-- Automatically runs when new user registers
TRIGGER: on_auth_user_created
FUNCTION: handle_new_user()
```

---

## 🎨 DESIGN SYSTEM

### **Colors:**
```
Background:  slate-950
Surface:     slate-900/80
Border:      slate-800
Text:        slate-50, slate-100
Accent:      emerald-400, emerald-500
```

### **Components:**
```
Buttons:     rounded-xl bg-emerald-500
Inputs:      rounded-xl border-slate-700
Cards:       rounded-2xl border-slate-800
```

---

## 📁 FILE STRUCTURE

```
apps/frontend/
├── app/
│   ├── layout.tsx              (Root layout)
│   ├── globals.css             (Global styles)
│   ├── page.tsx                (Redirect to /ht)
│   ├── ht/                     (Haitian Creole)
│   │   ├── page.tsx            (Landing page)
│   │   ├── auth/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── super-admin/
│   │   │   ├── layout.tsx
│   │   │   └── dashboard/page.tsx
│   │   ├── admin/
│   │   │   ├── layout.tsx
│   │   │   └── dashboard/page.tsx
│   │   └── client/
│   │       ├── layout.tsx
│   │       └── dashboard/page.tsx
│   └── providers.tsx
├── components/
│   └── layout/
│       └── DashboardLayout.tsx (Shared layout)
├── hooks/
│   └── useUser.ts
├── lib/
│   └── supabase-browser.ts
└── i18n/
    ├── ht.json
    ├── en.json
    └── es.json
```

---

## 🔧 ENVIRONMENT VARIABLES

**File**: `apps/frontend/.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=https://ioeyzpgozkuusbrhfpyp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

---

## ✅ FEATURES WORKING

- ✅ Landing page (modern design)
- ✅ Login system (Supabase Auth)
- ✅ Auto user setup (DB trigger)
- ✅ 3-tier roles (Super Admin, Admin, Client)
- ✅ Role-based routing
- ✅ Unified dashboards
- ✅ Trilingual structure (HT, EN, ES)
- ✅ SEO optimized

---

## 🐛 TROUBLESHOOTING

### **Server not running?**
```bash
cd "G:\Faner Agency AI\apps\frontend"
npm run dev
```

### **Login issues?**
1. Check Supabase project URL
2. Verify email is confirmed in Supabase
3. Check user exists in `public.users` table
4. Verify workspace is linked

### **Database trigger not working?**
```sql
-- Run in Supabase SQL Editor:
SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
```

---

## 📚 DOCUMENTATION

- `SESSION_SUMMARY_DESIGN_UPGRADE.md` - Latest changes
- `FINAL_SOLUTION.md` - Auto user setup
- `3_TIER_SYSTEM_PLAN.md` - Role system
- `SUPABASE_SETUP.md` - Database guide

---

## 🎯 NEXT TASKS

1. ✅ ~~Login page design~~ (DONE)
2. ✅ ~~Landing page design~~ (DONE)
3. ✅ ~~Root layout + SEO~~ (DONE)
4. 🔄 Register page design
5. 🔄 Forgot password design
6. 🔄 Dashboard content pages
7. 🔄 AI agents integration
8. 🔄 API routes
9. 🔄 Email templates
10. 🔄 Production deployment

---

## 💡 TIPS

- Use **Ctrl+Shift+R** to hard refresh browser
- Check browser console for errors (F12)
- Supabase logs: Project → Logs → Database
- Hot reload enabled (changes auto-refresh)

---

**STATUS**: ✅ Design Layer Complete  
**NEXT**: Content & Functionality  
**READY TO SCALE**: 🚀

---

**QUICK COMMANDS:**

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Type check
npm run type-check

# Lint
npm run lint
```

**ENJOY BUILDING! 🎉**

