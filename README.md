# OCEANIX

A platform for crowdsourced ocean hazard reporting on India's coast. Citizens report hazards from a
mobile app, volunteers help on the ground, and admins review and publish alerts.

Started as a four-person team project for Smart India Hackathon. Now being rebuilt by Jison R.
**It is an early prototype and not ready for real emergency use.**

## Status

| Area                                             | State                                                                       |
| ------------------------------------------------ | --------------------------------------------------------------------------- |
| Email sign-up and sign-in, profiles              | Working                                                                     |
| Weather dashboard                                | Working, except air quality                                                 |
| Hazard reports with photos                       | Working                                                                     |
| Offline reports                                  | Saved on the device but never uploaded ([future work](docs/future-work.md)) |
| Volunteer approval                               | Approve in the Supabase dashboard; no admin screen yet                      |
| Shelters                                         | Sample data                                                                 |
| Essentials, missing persons, search and risk map | Placeholders                                                                |
| Admin dashboard                                  | Scaffold only                                                               |
| Social media analytics and ML models             | Planned                                                                     |

## Tech stack

- **Mobile:** React Native, Expo, TypeScript, SQLite
- **Admin:** React, Vite, TypeScript
- **Backend:** Supabase (Auth, Postgres with Row Level Security, Storage)
- **Data:** Open-Meteo (weather and air quality), OpenStreetMap Nominatim (place names)

## Project layout

```
oceanix-mobile/src/
  app/        startup and navigation
  features/   one folder per feature (auth, reports, weather, ...)
  shared/     components, theme and Supabase client
oceanix-admin/src/
  app/        the admin app
  shared/     Supabase client
  styles/     global styles
supabase/
  migrations/ database tables and security rules
  tests/      checks that try to break those rules
docs/             design notes and plans
```

Code used by one feature stays in that feature's folder. Code with no feature of its own goes in
`shared/`.

## Getting started

Install the formatting tool once, from the project root:

```
npm install
```

### Supabase

Create a project, then run each file in `supabase/migrations/` in order in its SQL Editor. Run
`supabase/tests/access_checks.sql` afterwards to confirm the security rules. During development,
turn off email confirmation under **Authentication**.

Never put the secret or `service_role` key in either app.

### Mobile

Copy `oceanix-mobile/.env.example` to `.env.local` and add your project URL and publishable key.

```
cd oceanix-mobile
npm install
npx expo start
```

### Admin

Copy `oceanix-admin/.env.example` to `.env.local` and add the same two values.

```
cd oceanix-admin
npm install
npm run dev
```

## Working together

- Branch from `develop` and open a pull request back into `develop`.
- Name commits like `feat(mobile): add shelter map` or `fix(admin): handle empty list`.
- Before opening a pull request:

| Where            | Commands                               |
| ---------------- | -------------------------------------- |
| Project root     | `npm run format`                       |
| `oceanix-mobile` | `npm run typecheck` and `npm run lint` |
| `oceanix-admin`  | `npm run build` and `npm run lint`     |

The mobile app has known type-check and lint errors that are still to be fixed. Do not add new ones.
