# Room Reservations Web

MVP web app for reserving 3 shared meeting rooms. Built with Nuxt 4 + SQLite.

## Features
- Email + password auth
- Room list + QR-friendly room routes
- Daily or weekly schedule view (env-driven)
- Create and cancel reservations (max 2 hours)

## Setup
1. Install dependencies
   - `npm install`
2. Create `.env`
   - `SESSION_SECRET=change-me`
   - `SCHEDULE_VIEW=daily` (or `weekly`)
3. Run dev server
   - `npm run dev`

## QR Codes
Each room uses a URL like:
- `/r/1`
- `/r/2`
- `/r/3`

Point each room’s QR code to the appropriate URL.
