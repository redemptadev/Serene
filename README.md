# Find My BnB Kilifi

Find My BnB Kilifi is a React and Vite booking platform for discovering and managing stays in Kilifi.

## Local development

```bash
npm install
npm run dev
```

Available scripts:

- `npm run dev` starts the local development server.
- `npm run build` creates a production build.
- `npm run lint` checks the project with ESLint.
- `npm run preview` serves the production build locally.

## Project handover

The application branding is **Find My BnB Kilifi**. Visible branding, browser metadata, package metadata, booking payment descriptions, and fallback copy use this name. Supabase configuration is read from the existing environment variables used by `src/lib/supabase.js`.

The M-Pesa STK push function is located at `supabase/functions/mpesa-stk-push/index.ts` and requires its deployment environment secrets to be configured in Supabase.
