# AI Digital Identity & Trust Platform demo

[Open the public demo](https://dharunika2301.github.io/AI-Digital-Identity-Trust-Platform/).

This portfolio version comes from the React frontend on the
`feature/trustid-improvements` branch. It uses fictional identities,
browser-local access logs, and simulated verification decisions. Visitors can
try the Verification Center, update sample permissions, and download CSV and
PDF reports. The public demo does not use the camera, Flask, MongoDB, or face
recognition. Edits last for the browser tab session.

GitHub Pages serves `docs/` from `portfolio-demo`. To rebuild, run `npm ci`
in `frontend/`, set `PUBLIC_URL=/AI-Digital-Identity-Trust-Platform` and
`GENERATE_SOURCEMAP=false`, and run `npm run build`. Replace the contents of
`docs/` with `frontend/build/` and keep `docs/.nojekyll`.
