# npm / Vite workflow sample

Inspect the project's `package.json`, lockfile and existing scripts first. Use the package manager already selected by the project; do not mix npm, pnpm and yarn or regenerate lockfiles casually. If npm is selected, use the matching committed `package-lock.json` for deterministic installs.

## Install and inspect scripts

```bash
node --version
npm --version
npm run
```

For an npm project with a committed lockfile:

```bash
npm ci
```

Do not run `npm ci` if this is not an npm project or `package-lock.json` is absent. Do not commit `.env`, `.env.local`, credentials or endpoint secrets.

## Check and build

Run only scripts present in `package.json`; common examples are:

```bash
npm run check       # typecheck/lint if defined by this project
npm run test        # test suite if defined
npm run build       # production build if defined
```

If a script name is absent, report it as “not defined”; do not claim it passed. Repo sample `examples/npm-verify.sh` lists and runs available checks/builds. It deliberately does not start a persistent server.

## Start Vite

Use the project's `dev` script. Example when Vite is bound to an interface for Codespaces port forwarding:

```bash
npm run dev -- --host 0.0.0.0 --port 3000 --strictPort
```

For a VPS, prefer bind `127.0.0.1` and expose through an authenticated reverse proxy or SSH tunnel, not directly to the public Internet. Codespaces ports should remain private unless the user explicitly chooses otherwise. For a one-off local check:

```bash
curl --fail --show-error --silent http://127.0.0.1:3000/ -o /tmp/nekovm-home.html
```

HTTP 200 proves only that the web route answered. It does not prove QEMU, VNC, WebSocket, guest boot or serial works.

## Sample safe endpoint resolver

See `examples/console-endpoints.ts` for a typed sample. Supply explicit `novnc`/`serial` URLs when needed; do not embed a transient sandbox/session hostname into committed source. If the preview hostname cannot be mapped with a known rule, show a configuration error rather than a fake connected iframe.
