# 🔐 ENVIRONMENT VARIABLES TEMPLATE

**File**: Copy this to `apps/frontend/.env.local`  
**⚠️ IMPORTANT**: NEVER commit `.env.local` to Git!

---

## 📋 **COPY THIS TO `.env.local`**

```env
# ============================================================================
# FANER AGENCY - Environment Variables
# ============================================================================

# ----------------------------------------------------------------------------
# SUPABASE (REQUIRED) ✅
# ----------------------------------------------------------------------------
# Get from: https://app.supabase.com/project/_/settings/api

NEXT_PUBLIC_SUPABASE_URL=https://ioeyzpgozkuusbrhfpyp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# ----------------------------------------------------------------------------
# APP CONFIGURATION (OPTIONAL)
# ----------------------------------------------------------------------------

NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=FANER AGENCY

# ----------------------------------------------------------------------------
# AI SERVICES (OPTIONAL - For AI Features)
# ----------------------------------------------------------------------------

# OpenAI (for content generation)
# Get from: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-...

# ----------------------------------------------------------------------------
# PAYMENT PROCESSING (OPTIONAL - For billing)
# ----------------------------------------------------------------------------

# Stripe
# Get from: https://dashboard.stripe.com/apikeys
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# ----------------------------------------------------------------------------
# CACHING & RATE LIMITING (OPTIONAL)
# ----------------------------------------------------------------------------

# Upstash Redis
# Get from: https://console.upstash.com
UPSTASH_REDIS_URL=https://...
UPSTASH_REDIS_TOKEN=...

# ----------------------------------------------------------------------------
# MONITORING & ANALYTICS (OPTIONAL)
# ----------------------------------------------------------------------------

# Sentry (Error tracking)
# Get from: https://sentry.io
NEXT_PUBLIC_SENTRY_DSN=https://...
SENTRY_AUTH_TOKEN=...

# PostHog (Product analytics)
# Get from: https://posthog.com
NEXT_PUBLIC_POSTHOG_KEY=phc_...
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com

# ----------------------------------------------------------------------------
# EMAIL SERVICES (OPTIONAL)
# ----------------------------------------------------------------------------

# Resend (Email notifications)
# Get from: https://resend.com
RESEND_API_KEY=re_...

# ----------------------------------------------------------------------------
# FEATURE FLAGS (OPTIONAL)
# ----------------------------------------------------------------------------

NEXT_PUBLIC_WHITE_LABEL_ENABLED=false
NEXT_PUBLIC_2FA_ENABLED=false
NEXT_PUBLIC_ANALYTICS_ENABLED=true

# ============================================================================
```

---

## 🎯 **WHAT YOU NEED**

### **Minimum (To Start)**:
```env
NEXT_PUBLIC_SUPABASE_URL=https://ioeyzpgozkuusbrhfpyp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
SUPABASE_SERVICE_ROLE_KEY=your-key
```

### **For Full Features**:
- Add `OPENAI_API_KEY` - For AI content generation
- Add `STRIPE_*` - For payments
- Add `SENTRY_DSN` - For error tracking

---

## 📖 **HOW TO USE**

### **Step 1**: Create file
```bash
cd apps/frontend
cp ENV_TEMPLATE.md .env.local
```

### **Step 2**: Edit `.env.local`
- Replace `your-anon-key-here` with real keys
- Remove lines you don't need
- Save file

### **Step 3**: Verify
```bash
# Check file exists and is in gitignore
cat .env.local
git status  # Should NOT show .env.local
```

---

## ⚠️ **SECURITY WARNINGS**

### **NEVER**:
- ❌ Commit `.env.local` to Git
- ❌ Share keys publicly
- ❌ Put keys in code
- ❌ Screenshot with keys visible

### **ALWAYS**:
- ✅ Keep `.env.local` private
- ✅ Use `.env.example` for templates
- ✅ Rotate keys if exposed
- ✅ Use different keys for dev/prod

---

## 🚀 **FOR VERCEL DEPLOYMENT**

Add variables in Vercel Dashboard:
1. Go to Project Settings → Environment Variables
2. Add each variable
3. Select environments (Production, Preview, Development)
4. Save & redeploy

---

**🔐 KEEP YOUR KEYS SAFE! 🔐**

