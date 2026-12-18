# The Smart Way — Setup

## Démarrage rapide

```bash
# 1. Cloner / copier les fichiers dans ton projet
# 2. Installer les dépendances
npm install

# 3. Copier les variables d'environnement
cp .env.local.example .env.local
# → Remplir toutes les valeurs (voir ci-dessous)

# 4. Lancer en dev
npm run dev
```

## Variables d'environnement

### Supabase
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (ne jamais exposer)

### Stripe
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`

### Site et e-mails
- `NEXT_PUBLIC_SITE_URL`
- `RESEND_API_KEY`
- `MAIL_FROM`

Le webhook Stripe est disponible sur `/api/stripe/webhook`.

## Créer le premier compte admin

1. Supabase Dashboard → Authentication → Users → Invite user
2. Entrer ton email de coach et valider l'invitation
3. Dans SQL Editor, exécuter :
```sql
update public.users set role = 'admin' where email = 'ton@email.com';
```

## Structure des routes

| Route | Accès | Description |
|-------|-------|-------------|
| `/` | Public | Page vitrine |
| `/boutique` | Public | Boutique (achat nécessite connexion) |
| `/login` | Public | Connexion |
| `/espace` | Client | Planning, programme, messages, rappels |
| `/compte` | Client | Profil, notifications, sécurité |
| `/admin/*` | Admin | Administration, clients, programmes, notes, statistiques |
| `/admin/boutique` | Admin | Gestion produits |

## Déploiement Vercel

1. Push sur GitHub
2. Importer le repo dans Vercel
3. Ajouter toutes les variables d'environnement dans Project Settings → Environment Variables
4. Déployer

Pour les webhooks Stripe en production :
- Stripe Dashboard → Webhooks → Add endpoint
- URL : `https://ton-domaine.com/api/stripe/webhook`
- Events : `checkout.session.completed`, `checkout.session.expired`

## Actu quotidienne (rédigée avec une IA de chat, validée par le coach)

Aucune clé API, aucun coût : le coach utilise l'IA de son choix (ChatGPT, Gemini, Claude…).

1. Supabase → SQL Editor : exécuter `supabase/migrations/20261217_daily_news.sql` (une seule fois)
2. Chaque jour, dans `/admin/actu` :
   1. copier le script (date du jour déjà incluse) et le coller dans l'IA, recherche web activée ;
   2. coller la réponse de l'IA, « Analyser », puis « Enregistrer comme brouillon » ;
   3. relire, vérifier les liens, corriger si besoin, puis « Publier ».
3. Les clients voient la dernière actu publiée dans **Notifications → Actu**.

Le script et le lecteur de réponse sont dans `lib/news.ts` (`buildNewsPrompt` / `parseNewsInput`) :
si tu changes le format demandé à l'IA dans l'un, adapte l'autre.
