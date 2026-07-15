# OCEANIX

Integrated platform for crowdsourced ocean hazard reporting & social media analytics, focused on Indian coastal regions.

## Repo layout (monorepo)

- `oceanix-mobile/` — React Native + Expo app (Citizen & Volunteer roles)
- `oceanix-admin/` — React + Vite admin dashboard (Admin role)
- `oceanix-ml-server/` — Optional Python/FastAPI ML backend (planned)

## Getting started

Each package has its own `.env.example` — copy it to `.env` and fill in your Firebase project credentials before running.

### Mobile
```
cd oceanix-mobile
npm install
npx expo start
```

### Admin
```
cd oceanix-admin
npm install
npm run dev
```

## Status

See project docs/planning notes for current implementation status per module.
