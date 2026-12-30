# OCEANIX

A platform for crowdsourced ocean hazard reporting on India's coast. Citizens report hazards from a
mobile app, volunteers help on the ground, and admins review and publish alerts.

Built by a team of four as a portfolio project. **It is an early prototype and not ready for real
emergency use.**

## Status

| Area                                                      | State                                                         |
| --------------------------------------------------------- | ------------------------------------------------------------- |
| Email sign-up and sign-in                                 | Written; needs a new Firebase project                         |
| Weather dashboard, hazard reports, offline queue, profile | Screens written but not yet reachable; navigation fix pending |
| Offline report sync                                       | Queue written; automatic upload not connected                 |
| Volunteer approval                                        | Waiting screen only; no admin approval screen                 |
| Shelters                                                  | Sample data                                                   |
| Essentials, missing persons, search and risk map          | Placeholders                                                  |
| Admin dashboard                                           | Scaffold only                                                 |
| Social media analytics and ML models                      | Planned                                                       |

## Tech stack

- **Mobile:** React Native, Expo, TypeScript, SQLite
- **Admin:** React, Vite, TypeScript
- **Backend:** Firebase Authentication and Cloud Firestore
- **Data:** Open-Meteo (weather and air quality), OpenStreetMap Nominatim (place names)

## Project layout

```
oceanix-mobile/src/
  app/        startup and navigation
  features/   one folder per feature (auth, reports, weather, ...)
  shared/     components, theme and Firebase setup
oceanix-admin/src/
  app/        the admin app
  shared/     Firebase setup
  styles/     global styles
firestore.rules   draft security rules; do not deploy yet
docs/             design notes and plans
```

Code used by one feature stays in that feature's folder. Code with no feature of its own goes in
`shared/`.

## Getting started

Install the formatting tool once, from the project root:

```
npm install
```

### Mobile

```
cd oceanix-mobile
npm install
npx expo start
```

Firebase settings are currently read from `expo.extra.firebase` in `app.json`.

### Admin

```
cd oceanix-admin
npm install
npm run dev
```

Copy `.env.example` to `.env` and fill in your Firebase project settings first.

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
