# Guide de Configuration Supabase

## 📋 Étapes pour Configurer Supabase

### Étape 1: Créer un Projet Supabase

1. Allez sur [supabase.com](https://supabase.com)
2. Créez un compte ou connectez-vous
3. Cliquez sur "New Project"
4. Remplissez les informations:
   - **Name**: `faner-agency` (ou votre nom)
   - **Database Password**: Choisissez un mot de passe fort (SAVEZ-LE!)
   - **Region**: Choisissez la région la plus proche
   - **Pricing Plan**: Free tier pour commencer

### Étape 2: Récupérer les Clés API

Une fois le projet créé:

1. Allez dans **Settings** → **API**
2. Copiez les valeurs suivantes:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon/public key**: Commence par `eyJ...`
   - **service_role key**: Commence par `eyJ...` (⚠️ NE JAMAIS EXPOSER CETTE CLÉ AU CLIENT!)

### Étape 3: Créer le Fichier .env.local

Créez un fichier `apps/frontend/.env.local` avec le contenu suivant:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anon_ici
SUPABASE_SERVICE_ROLE_KEY=votre_cle_service_role_ici

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# OpenAI API Key (pour les agents AI)
OPENAI_API_KEY=votre_cle_openai_ici
```

### Étape 4: Exécuter les Migrations

#### Option A: Via Supabase Dashboard (Recommandé)

1. Allez dans **SQL Editor** dans le dashboard Supabase
2. Ouvrez le fichier `supabase/migrations/001_initial_schema.sql`
3. Copiez tout le contenu
4. Collez-le dans l'éditeur SQL
5. Cliquez sur **Run** ou appuyez sur `Ctrl+Enter`

#### Option B: Via Supabase CLI

```bash
# Installer Supabase CLI (si pas déjà installé)
npm install -g supabase

# Se connecter à Supabase
supabase login

# Lier le projet local au projet Supabase
supabase link --project-ref votre-project-ref

# Pousser les migrations
supabase db push
```

### Étape 5: Configurer Row Level Security (RLS)

Les politiques RLS sont déjà incluses dans le fichier de migration, mais vous pouvez les vérifier dans:
- **Authentication** → **Policies** dans le dashboard Supabase

### Étape 6: Créer un Super Admin

Après avoir exécuté les migrations, créez un utilisateur super admin:

1. Allez dans **Authentication** → **Users**
2. Cliquez sur **Add User** → **Create new user**
3. Entrez:
   - **Email**: `admin@faner.agency` (ou votre email)
   - **Password**: Choisissez un mot de passe fort
   - **Auto Confirm User**: ✅ Cochez cette case
4. Cliquez sur **Create User**

Ensuite, dans **SQL Editor**, exécutez:

```sql
-- Mettre à jour le rôle de l'utilisateur en super_admin
UPDATE users 
SET role = 'super_admin' 
WHERE email = 'admin@faner.agency';
```

### Étape 7: Configurer les Edge Functions (Optionnel)

Pour déployer les Edge Functions:

```bash
# Installer Supabase CLI si pas déjà fait
npm install -g supabase

# Se connecter
supabase login

# Lier le projet
supabase link --project-ref votre-project-ref

# Déployer les fonctions
supabase functions deploy process-product-scan
supabase functions deploy publish-content
```

### Étape 8: Vérifier la Configuration

1. Redémarrez le serveur de développement:
   ```bash
   # Arrêter le serveur (Ctrl+C)
   npm run dev
   ```

2. Ouvrez http://localhost:3000/ht/auth/login
3. Essayez de vous connecter avec l'email du super admin

## 🔍 Vérification

### Vérifier que les Tables sont Créées

Dans Supabase Dashboard → **Table Editor**, vous devriez voir:
- ✅ `workspaces`
- ✅ `users`
- ✅ `products`
- ✅ `product_research_reports`
- ✅ `content_library`
- ✅ `posts_scheduled`
- ✅ `funnels`
- ✅ `pages`
- ✅ `leads`
- ✅ `transactions`
- ✅ `agent_memory`

### Vérifier les Extensions

Dans **SQL Editor**, exécutez:

```sql
SELECT * FROM pg_extension WHERE extname IN ('uuid-ossp', 'pgcrypto');
```

Vous devriez voir les deux extensions listées.

## 🚨 Problèmes Courants

### Erreur: "Missing Supabase environment variables"
- Vérifiez que le fichier `.env.local` existe dans `apps/frontend/`
- Vérifiez que les noms des variables sont corrects (commencent par `NEXT_PUBLIC_` pour les variables client)
- Redémarrez le serveur après avoir créé/modifié `.env.local`

### Erreur: "relation does not exist"
- Les migrations n'ont pas été exécutées
- Exécutez le fichier SQL dans Supabase Dashboard → SQL Editor

### Erreur: "permission denied"
- Vérifiez que RLS est activé sur les tables
- Vérifiez que les politiques RLS sont créées

## 📚 Ressources

- [Documentation Supabase](https://supabase.com/docs)
- [Guide RLS](https://supabase.com/docs/guides/auth/row-level-security)
- [Edge Functions](https://supabase.com/docs/guides/functions)

## ✅ Checklist

- [ ] Projet Supabase créé
- [ ] Clés API récupérées
- [ ] Fichier `.env.local` créé avec les bonnes valeurs
- [ ] Migrations exécutées
- [ ] Super admin créé
- [ ] Serveur redémarré
- [ ] Test de connexion réussi

Une fois toutes ces étapes complétées, votre application sera connectée à Supabase! 🎉

