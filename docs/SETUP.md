# SALAMI admin — one-time setup (for the site's developer)

The admin lives at `/admin/`. Logins use **Netlify Identity** (invite-only).
Edits go through `netlify/functions/admin.js`, which holds the GitHub token
server-side. Nothing here needs a paid service.

## How it works

- **Guardar borrador** commits to the `borrador` branch. Netlify only builds
  `main`, so drafts cost no deploys or credits.
- **Publicar cambios** writes one commit to `main` with everything in the
  draft. That's one Netlify deploy (15 credits on the credit-based plans).
- **Descartar cambios** deletes the `borrador` branch.
- Commits show the author "SALAMI Admin". Editors' emails never go into the
  public repo.
- Only `content/*.json` and `images/uploads/*` are written. The 9 experiences
  and 6 product lines are fixed lists; courses can be added and removed.

## Steps (Netlify UI, project salami-pasion-parrilla)

1. **Enable Identity.** Go to Project configuration → Identity → Enable Identity.
2. **Make registration invite-only.** In Identity → Registration, set
   Registration preferences to **Invite only**. Don't enable external
   providers.
3. **Use the Spanish emails.** In Identity → Emails, set each template path:
   - Invitation: `/admin/emails/invitacion.html`, subject «Invitación al administrador de SALAMI»
   - Recovery: `/admin/emails/recuperar.html`, subject «Restablecer su contraseña»
   - Confirmation: `/admin/emails/confirmacion.html`, subject «Confirme su correo»
   - Email change: `/admin/emails/cambio-correo.html`, subject «Confirme su nuevo correo»
4. **Create the GitHub token.** On GitHub, go to Settings → Developer
   settings → Fine-grained tokens → Generate new token.
   - Resource owner: the repo's owner. Repository access: **Only select
     repositories** → `salami-website`.
   - Permissions: Repository → **Contents: Read and write**. Nothing else.
   - Expiration: the longest your account allows. Put the renewal date in a
     calendar.
5. **Add the environment variables.** In Project configuration →
   Environment variables, add:
   - `GITHUB_TOKEN`: the token from step 4. Mark it **Contains secret values**.
   - `ADMIN_EMAILS`: Salami's email (comma-separate more later).
   - Optional, only if they change: `GITHUB_REPO` (default
     `catyobi/salami-website`), `BASE_BRANCH` (`main`), `DRAFT_BRANCH`
     (`borrador`).

   Then trigger a deploy (Deploys → Trigger deploy) so the function picks
   them up.
6. **Invite Salami.** In Identity → Invite users, enter his email. He gets the
   Spanish invitation, opens the link, chooses a password and lands in the
   admin.

## Adding the secretary later

Invite her email in Identity (free), **and** either add her email to
`ADMIN_EMAILS` or give her the role `admin` in Identity → her user → Edit
roles. Both conditions are required, so an account that is only invited
can't edit anything.

## Removing someone's access

Delete the user in Identity, and remove the email from `ADMIN_EMAILS`.

## When the GitHub token expires

The admin shows: «El sitio no tiene permiso para guardar en GitHub…».
Create a new token (step 4) and replace `GITHUB_TOKEN`, then trigger a
deploy.

## Local testing

`netlify dev` serves the site and the function. On `localhost` only, the
admin accepts a test token from `localStorage["adm-dev-token"]`. Run it
against throwaway branches (`BASE_BRANCH=prueba-base`,
`DRAFT_BRANCH=prueba-borrador`) so `main` isn't touched.
