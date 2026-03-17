# Future To-Do

## Hosting & Infrastructure

- [ ] **Azure Static Web Apps setup** — Create the Azure SWA resource, connect GitHub repo for CI/CD, configure the build (app location: `/`, API location: `/api`, output location: `/dist`)
- [ ] **Azure environment variables** — Set `RESEND_API_KEY` and `VITE_MAPBOX_TOKEN` as Application Settings in the Azure portal
- [ ] **Install API dependencies** — Run `npm install` inside the `api/` directory (Azure Functions need their own `node_modules`)
- [ ] **Custom domain** — Configure the purchased domain in Azure SWA settings and set up DNS records
- [ ] **SSL certificate** — Azure SWA provides free SSL, but it needs to be activated after the custom domain is configured
- [ ] **Resend domain verification** — Verify the sending domain with Resend so emails don't land in spam. The `from` address in `api/submit/index.ts` is currently `noreply@deckestimator.com`

## API Improvements

- [ ] **Tenant config sharing** — The `tenantEmails` map in `api/submit/index.ts` is manually maintained and duplicates the `emailRecipient` from tenant configs. This should be refactored so the API reads from a shared source (e.g., the same JSON files, or a lightweight database)
- [ ] **Request validation** — Add Zod validation to the API endpoint to validate the incoming request body server-side before sending the email
- [ ] **Rate limiting** — Add rate limiting to the submit endpoint to prevent spam/abuse
- [ ] **Confirmation email** — Optionally send a confirmation email to the customer after submission
- [ ] **Static map image in email** — Include a Mapbox Static Images API snapshot of the polygon drawn on satellite imagery in the email body. The URL format is: `https://api.mapbox.com/styles/v1/mapbox/satellite-streets-v12/static/geojson({encoded_polygon})/{lng},{lat},18/600x400@2x?access_token={token}`

## UI/UX

- [ ] **Tenant logo placeholder** — Currently the header shows a broken image if the logo file is missing. Add a fallback (company name initials or a generic icon)
- [ ] **Loading states** — Add skeleton/spinner states for map loading, geocoder searching, and form submission
- [ ] **Error boundaries** — Wrap major sections in React error boundaries so a crash in the map doesn't take down the whole app
- [ ] **Live measurements during drawing** — Currently measurements only display after the polygon is closed. Enhance to show running measurements as the user draws each line segment
- [ ] **Undo last point** — Allow the user to undo the last placed vertex while drawing (mapbox-gl-draw supports this via custom modes)
- [ ] **Mobile drawing UX** — Test and optimize touch interactions for polygon drawing on mobile devices. May need larger touch targets or instructional tooltips
- [ ] **Drawing instructions overlay** — Add a semi-transparent instructional overlay on the map for first-time users ("Tap to place points, tap the first point to finish")
- [ ] **Form persistence** — Save wizard progress to `localStorage` so users don't lose their data if they accidentally close the tab

## Multi-Tenancy

- [ ] **Tenant 404 page** — Currently falls back to `acme-decks` if the slug isn't found. Should show a proper "company not found" page
- [ ] **Tenant preview/admin** — A way to preview a tenant's configuration without deploying (e.g., a `/preview?config=...` mode)

## Testing

- [ ] **Unit tests** — Add tests for `calcMeasurements()`, `loadTenant()`, and the wizard reducer
- [ ] **E2E tests** — Add Playwright or Cypress tests for the full wizard flow
- [ ] **Cross-browser testing** — Verify Mapbox GL JS works in all target browsers (WebGL required)

## Build & Dev Experience

- [ ] **SWA CLI for local dev** — Install `@azure/static-web-apps-cli` and configure `swa start` to run the frontend and API functions together locally. Currently only the frontend runs via `npm run dev`; the API endpoint returns a network error
- [ ] **Code splitting** — The `mapbox-gl` chunk is 1.7 MB. Consider lazy-loading map components only when the user reaches Step 2
- [ ] **Remove test data** — The `EstimatorContext` initial state has pre-filled contact info for testing. Remove before production: change `contact: { name: 'John Doe', email: 'john@example.com', phone: '555-123-4567' }` back to empty strings in `src/context/EstimatorContext.tsx`
- [ ] **Mapbox token URL restrictions** — Before going public, create a new Mapbox token (not the default public token) with URL restrictions for `localhost` and the production domain. The default public token cannot have restrictions added

## Email & Notifications

- [ ] **Resend account setup** — Create a Resend account, verify the sending domain, and get an API key
- [ ] **Email template polish** — The current HTML email in `api/submit/index.ts` is basic inline HTML. Consider a proper email template with responsive design
- [ ] **Email sends option labels, not IDs** — Currently the email body includes the raw option IDs (e.g., `composite-trex`) instead of display labels (e.g., `Trex Composite`). The API should resolve IDs to labels using the tenant config
- [ ] **Google Maps link in email** — The email includes a `View on Google Maps` link using the property coordinates, which is functional but could be enhanced with the Mapbox Static Image showing the drawn polygon

## Git & CI/CD

- [ ] **Initialize git repository** — The project is not yet a git repo. Run `git init`, create `.gitignore` entries for `.env.local` and `node_modules/`
- [ ] **GitHub repository** — Push to GitHub, connect to Azure Static Web Apps for automatic deployments
- [ ] **GitHub Actions workflow** — Azure SWA auto-generates a workflow file when connected; review and customize build settings
