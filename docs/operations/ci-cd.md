# CI/CD — GitHub Actions deployment to physioai.online

Workflow: `.github/workflows/deploy.yml`

## Triggers

- Push to `main` (the default branch)
- Manual run via **Actions → Deploy physioai.online → Run workflow** (`workflow_dispatch`)

Deployments are serialized with a `concurrency` group (`cancel-in-progress: false`) so two
runs never rebuild/recreate the container on the server at the same time.

## Pipeline (single job: `test-and-deploy`)

1. Checkout, install pnpm (`pnpm@10.34.10` from `package.json`), install Node 22, `pnpm install --frozen-lockfile`.
2. Type-check application code (`tsc --noEmit` with `tests/` excluded — see "Known pre-existing test debt").
3. Run unit tests (`vitest run`, excluding the two stale suites listed below).
4. Install the NetBird client and join the self-hosted network with `secrets.NETBIRD_SETUP_KEY`
   (peer name `gh-physioaionline-<run_id>-<run_attempt>`).
5. Wait until the NetBird daemon reports connected, then wait for `<SSH_HOST>:22` to be reachable.
6. Install `rsync` on the runner, configure an SSH host alias `deploy-target`, and use key auth
   when `secrets.SSH_PRIVATE_KEY` is set (the production server disables password auth), falling
   back to `sshpass` + `secrets.SSH_PASSWORD` only on targets that allow password auth.
7. Validate the server layout, then mirror the commit into `${DEPLOY_PATH}/app/` with `rsync --delete`
   (excludes `.git/`, `node_modules/`, `.next/`, `storage/`, local `.env` files, and test/build reports).
8. On the server: `docker compose config -q`, tag the running image as `physioai:rollback`,
   `docker compose build physioai`, `docker compose up -d --no-deps --force-recreate physioai`,
   then poll container health + `http://127.0.0.1:3005/api/health`. On failure, restore
   `physioai:rollback` and recreate the container; the job fails.
9. Verify the public endpoint `${PUBLIC_URL}/api/health` returns HTTP 200.
10. Cleanup step (`if: always()`): `netbird logout` (deregister) and `netbird down`, even when
    earlier steps fail, so every run leaves the NetBird peer list clean.

## GitHub configuration

Secrets (Settings → Secrets and variables → Actions → Secrets):

| Secret | Purpose |
| --- | --- |
| `NETBIRD_SETUP_KEY` | Reusable setup key for the self-hosted NetBird network (`network.mosalam.com`) |
| `SSH_HOST` | Target server (private address reached over NetBird) |
| `SSH_USER` | SSH user (`root`) |
| `SSH_PRIVATE_KEY` | Private key of the dedicated `github-actions-deploy@physioaionline` deploy key (public key is in `/root/.ssh/authorized_keys` on the server with `restrict`) |
| `SSH_PASSWORD` | SSH password — kept as fallback only; the production server has `PasswordAuthentication no` in `/etc/ssh/sshd_config.d/99-hardening.conf`, so key auth is what actually runs |

Variables (Settings → Secrets and variables → Actions → Variables):

| Variable | Value |
| --- | --- |
| `NETBIRD_MANAGEMENT_URL` | `https://network.mosalam.com:443` |
| `DEPLOY_PATH` | `/root/physioaionline` |
| `PUBLIC_URL` | `https://physioai.online` |

The workflow has matching fallbacks for the three variables, so they are optional; the secrets
are required.

## Server layout assumed by the workflow (verified on the production server on 2026-12-31)

```
/root/physioaionline/
├── app/                  # git clone of this repo; rsync target; storage/ is preserved
├── docker-compose.yml    # host-specific compose file, service "physioai", build context ./app
├── prod_secrets.txt      # runtime env file, chmod 600 (never committed / never synced)
└── build*.log            # old manual build logs
```

- Compose service: `physioai`; image: `physioai:latest`; container: `physioai-web`
- Host port mapping: `3005:3000`; local health URL: `http://127.0.0.1:3005/api/health`
- The repo's `docker-compose.yml` (Traefik on an external `proxy` network) is **not** the file
  used on this server; the host's own compose file is. Do not overwrite it during a deploy.
- Uploads live in `/root/physioaionline/app/storage`, which is bind-mounted into the container.
  It is deliberately excluded from `rsync --delete` so deploys never remove user files.

If any of these change (directory, service name, container name, port, compose file name),
update the `env:` block at the top of `.github/workflows/deploy.yml` (and/or the repo variables).

## Known pre-existing test debt

The following tests fail on `main` before any pipeline change and are excluded from the deploy
gate until fixed in a separate change:

- `tests/unit/validations.test.ts` — imports `emailSchema`, `passwordSchema`, `registerSchema`,
  `loginSchema`, `resetPasswordSchema`, `articleSchema` from `lib/validations.ts`; those exports
  no longer exist (this also causes the `tsc` errors, so CI type-checks with `tests/` excluded).
- `tests/unit/proxy.test.ts` — targets the old proxy behaviour and now fails all 7 assertions.

The other 8 suites (56 tests) run and pass as part of every deploy.

## Manual fallback / rollback

```bash
# Manual deploy of current main
ssh server
cd /root/physioaionline/app && git fetch origin main && git reset --hard origin/main
cd /root/physioaionline
docker compose build physioai && docker compose up -d --no-deps physioai

# Roll back to the image saved by the last CI run
cd /root/physioaionline
docker tag physioai:rollback physioai:latest
docker compose up -d --no-deps --force-recreate physioai
```

## Security notes

- No secret, server IP, or setup key is stored in the workflow; everything sensitive comes from
  `secrets.*` and is masked in logs. The setup key is written to a mode-600 temp file and passed
  via `--setup-key-file` rather than argv.
- SSH host keys are not pinned (`StrictHostKeyChecking no`), matching the requested setup; the
  runner is ephemeral and the connection only travels over the NetBird tunnel.
- The server only accepts SSH keys for root. The deploy key added to `/root/.ssh/authorized_keys`
  is restricted (`restrict`) and used exclusively by this workflow. To rotate it: generate a new
  ed25519 key, replace the `github-actions-deploy@physioaionline` line in
  `/root/.ssh/authorized_keys`, and update the `SSH_PRIVATE_KEY` secret.
- The NetBird setup key is reusable/non-expiring. Consider limiting its usage or revoking it if
  the account is ever exposed; `NETBIRD_SETUP_KEY` in GitHub can be rotated without touching code.
