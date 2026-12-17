# HVAC Assistant

Use Node 22.12+ and run `npm ci` here. Start Supabase and Flask in the backend checkout first. Add missing entries from [.env.example](.env.example) to `.env.local`. Use the local CLI publishable key, never the secret or service role key. Run `npm run dev` and open http://localhost:5173. Vite proxies /api to LOCAL_API_URL.

## Account flows

React uses one Supabase client for PKCE, session restoration and token refresh. Open verification and recovery links in the browser that requested them. Allowlist the exact frontend URLs ending in `/verified` and `/reset-password`. Enable email confirmation, both email change confirmations, and current-password validation for ordinary password changes. Set the minimum password length to 8. Deploy the backend's delete-account Edge Function with FRONTEND_URL equal to this site's origin.

Test registration, verification, logout, recovery, refresh, and a private manual link while signed out. Confirm a second user cannot see the first user's sessions. Use disposable data to test deletion. An unsuccessful request to /ask is never automatically replayed.

## Deployment

Run `npm run lint` and `npm run build`. Azure Static Web Apps uses repository variables VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY and VITE_API_BASE_URL on main. Use the HTTPS Flask base URL including /api/v1. Pull request builds use STAGING_SUPABASE_URL, STAGING_SUPABASE_PUBLISHABLE_KEY and STAGING_API_BASE_URL. Set the frontend origin in Flask and Supabase for each environment. Configure the staging redirect allowlist before testing a preview. Use the same Supabase project as Flask and its database in each environment.
