# 🚀 Guide Rapide - Configuration Supabase

## Étape 1: Créer le Fichier .env.local

Créez manuellement le fichier `apps/frontend/.env.local` avec ce contenu:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anon_ici
SUPABASE_SERVICE_ROLE_KEY=votre_cle_service_role_ici

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# OpenAI API Key
OPENAI_API_KEY=votre_cle_openai_ici
```

## Étape 2: Obtenir les Clés Supabase

1. Allez sur [supabase.com](https://supabase.com) et créez un compte
2. Créez un nouveau projet
3. Allez dans **Settings** → **API**
4. Copiez:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` ⚠️ SECRET!

## Étape 3: Exécuter les Migrations

1. Dans Supabase Dashboard, allez dans **SQL Editor**
2. Ouvrez le fichier `supabase/migrations/001_initial_schema.sql`
3. Copiez tout le contenu
4. Collez dans l'éditeur SQL
5. Cliquez sur **Run** (ou Ctrl+Enter)

## Étape 4: Créer un Super Admin

1. Allez dans **Authentication** → **Users** → **Add User**
2. Créez un utilisateur avec votre email
3. Cochez **Auto Confirm User**
4. Dans **SQL Editor**, exécutez:

```sql
UPDATE users 
SET role = 'super_admin' 
WHERE email = 'votre-email@exemple.com';
```

## Étape 5: Redémarrer le Serveur

```bash
# Arrêter le serveur (Ctrl+C dans le terminal)
# Puis relancer:
npm run dev
```

## ✅ Vérification

Ouvrez http://localhost:3000/ht/auth/login et connectez-vous avec votre super admin!

---

Pour plus de détails, consultez `SUPABASE_SETUP.md`

