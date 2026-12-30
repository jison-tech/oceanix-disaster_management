# Future work

## Offline report sync

### What happens today

When there is no internet, a report is saved on the device without its photo. Nothing uploads it
later: `runSyncOnce()` in `features/reports/syncManager.ts` exists but is never called. The app
still tells the user the report was saved, so they may think it will be sent.

### What to build

- Keep a lasting copy of the photo on the device until it is uploaded.
- Upload queued reports when the app starts and when the network returns.
- Send only the signed-in user's queued reports.
- If one report fails, carry on with the others.
- Delete the queued copy only after the upload succeeds.

### Done when

- A report made in airplane mode appears once, with its photo, after reconnecting.
- A second user on the same device never sends the first user's reports.

### Files

All under `oceanix-mobile/src/`:

- `features/reports/syncManager.ts`
- `features/reports/sqlite.ts`
- `features/reports/AlertsScreen.tsx`
- `app/App.tsx`
