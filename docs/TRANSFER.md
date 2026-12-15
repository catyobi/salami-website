# Transferring the site to Salami's own Netlify account

Goal: Salami owns the hosting (and any future hosting costs). The developer
keeps access only if he invites her.

## What should move with the project

The deploys, the GitHub link, the Identity users and the project's
environment variables are expected to move with the project. Netlify's
behaviour can change, so **check each one after the transfer** (step 4)
rather than assuming. Variables stored at the team level don't move: add
them again on the project.

## Steps

1. **Create Salami's account.** Salami (or someone with him) creates a free
   Netlify account with his own email. That gives him his own team. Free
   plan is fine for this site.
2. **Make the developer a member of his team.** Salami invites the
   developer's email (Team settings → Members). The transfer needs one
   person who belongs to both teams.
3. **Transfer the project.** In the current team, open salami-pasion-parrilla
   → Project configuration → General → **Transfer project** → choose
   Salami's team.
4. **Check after the transfer:**
   - The site still loads at https://salami-pasion-parrilla.netlify.app
   - Deploys → the GitHub link is still there (reconnect it if Netlify
     asks).
   - Identity → Salami's user is still listed and invite-only is still on.
   - Environment variables → `GITHUB_TOKEN` and `ADMIN_EMAILS` are present.
   - Log in to `/admin/`, save a small draft, then **Descartar cambios** (no
     deploy needed).
5. **Remove the developer, if he wants.** Afterwards Salami can remove the
   developer from his team, or keep her as a member for support.

## The GitHub repository (optional, separate decision)

The admin doesn't need Salami to have GitHub. The repo can stay under the
developer's account. If Salami should own it too:

1. Salami creates a free GitHub account.
2. Transfer the repo (repo Settings → Transfer ownership).
3. Create a new fine-grained token owned by the new account (see SETUP.md
   step 4), and update `GITHUB_TOKEN` and `GITHUB_REPO` in Netlify.
4. Re-link the repo in Netlify (Project configuration → Build & deploy →
   Link repository).

## Domain

salami.com.co is **not** connected. Connect it only when instructed. When
it is, do it in Salami's team after the transfer, so DNS and certificates
belong to him from the start.
