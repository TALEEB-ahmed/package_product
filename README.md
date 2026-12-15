# Anderson Ecotrack order dispatch

Confirming a pending order in the admin dashboard sends it to Ecotrack from the
`create-ecotrack-parcel` Supabase Edge Function. Apply the migrations in
`supabase/migrations/` before deployment. The function validates the order's
commune against Ecotrack, then stores the returned tracking number with the
order. A network timeout or ambiguous provider response is marked `unknown`;
check the Ecotrack dashboard before taking any action to avoid duplicate parcels.

Configure these values in Supabase Edge Function Secrets; never put the token in
the React app or a `VITE_*` variable:

- `ECOTRACK_BASE_URL`: the Ecotrack origin, for example
  `https://anderson-ecommerce.ecotrack.dz`
- `ECOTRACK_TOKEN`: a currently valid Ecotrack API token
- `ECOTRACK_ADMIN_USER_IDS`: comma-separated Supabase Auth user IDs allowed to
  dispatch orders. Find each ID in the Supabase Dashboard under Authentication
  > Users.

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are provided
to Supabase Edge Functions by the project runtime. Set secrets in the Supabase
Dashboard or with `supabase secrets set`, then deploy with
`supabase functions deploy create-ecotrack-parcel`. Rotate any API token that
has been shared in chat or another client-visible location.

The self-contained JavaScript function at
`supabase/functions/create-ecotrack-parcel/index.js` includes the Arabic-to-Latin
commune mapping required by Ecotrack. The mapping is derived from Open Admin
Data (CC BY 4.0): https://github.com/open-admin-data/algeria-administrative-divisions.

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
