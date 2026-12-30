# OCEANIX restructure and formatting

Date: 2026-12-30. Branch: `refactor/feature-structure`. Status: awaiting approval.

## Why

OCEANIX is a four-person resume and portfolio project that will be shared on LinkedIn.
The code should be easy to read and easy to split between four people.
Teammates start working after this is merged.

## Goals

- Group the mobile app by feature.
- Format and lint both apps the same way.
- Delete empty and unused files.
- Replace the placeholder READMEs.

## Not in this change

- Fixing bugs. The app behaves as it does now, so the citizen screens still do not work.
- Setting up the new Firebase project or changing `firestore.rules`.
- New features, new admin screens, or an ML server folder.

## Approaches considered

| Approach                            | Trade-off                                                     |
| ----------------------------------- | ------------------------------------------------------------- |
| A. Tidy the current folders by type | Few moves, but each feature stays spread across folders       |
| **B. Group by feature (chosen)**    | Nearly every import changes, but each person can own a folder |

## Mobile layout

```
oceanix-mobile/src/
  app/                  App, IntroScreen, RootNavigator, routes,
                        AuthStack, CitizenTabs, VolunteerStack
  features/
    auth/               AboutScreen, SignInScreen, SignUpScreen, AuthContext, authService
    weather/            HomeScreen, weatherService
    reports/            AlertsScreen, ReportsScreen, reportService, sqlite, syncManager, types
    profile/            ProfileScreen, userService, types
    volunteer/          VolunteerHomeScreen, VolunteerPendingScreen
    shelters/           SheltersScreen
    essentials/         EssentialsScreen
    missing-people/     MissingPeopleScreen
    emergency-contacts/ EmergencyContactScreen
    help/               HelpScreen
    search/             SearchScreen
  shared/
    components/         Brand, Button, Input, Card
    theme/              colors, spacing, typography
    firebase/           firebase
```

Rules:

- Code used by one feature lives in that feature. Code with no feature of its own goes in `shared/`.
- Imports stay relative. No path aliases.
- `types/models.ts` is split between `reports/types.ts` and `profile/types.ts`.
  The duplicate user types in `AuthContext` are merged only if the type-check result is unchanged.
- `CitizenTabs.tsx` moves as it is. Its self-import is fixed in the bug-fix step.

## Admin layout

```
oceanix-admin/src/
  main.tsx
  app/                  App.tsx, App.css
  shared/firebase.ts
  styles/index.css
```

Delete the unused `assets/react.svg`. No empty feature folders.

## Delete

The nine empty files: `ErrorMessage`, `Loading`, `mlClient`, `ProtectedRoute`, `alertService`,
`shelterService`, `constants`, `helpers`, `validators`. Delete `Card.tsx` too if nothing imports it.

## Tooling

- Root `package.json` holding only Prettier, with `format` and `format:check` scripts.
- `.prettierrc`: double quotes, semicolons, trailing commas, line width 100.
- `.editorconfig` and `.gitattributes` (LF line endings) so four machines agree.
- ESLint for mobile with `eslint-config-expo`, plus `lint` and `typecheck` scripts.
  Admin keeps its existing ESLint setup.
- Lint findings that need a behaviour change are listed for the bug-fix step, not fixed here.
- Add `.claude-flow/` to `.gitignore`.

## README

Root: what the project is, what works today and what is planned, setup, folder layout,
and how the team branches and commits. Admin: replace the Vite template text.
No feature is described as working unless it does.

## Commits

1. Add this plan and delete empty files.
2. Move files and update imports.
3. Add tooling.
4. Apply formatting (no hand edits).
5. Update READMEs.

Nothing is pushed or merged without asking.

## Done when

- `npm run format:check` passes.
- The mobile type-check shows the same 3 errors as before and no new ones.
- `npx expo export` bundles the mobile app, which shows every import resolves.
- Admin `build` and `lint` pass.

## Next steps, separate plans

1. Fix the citizen navigation, offline sync and other bugs.
2. New Firebase project, secure rules, config read from `.env`.
