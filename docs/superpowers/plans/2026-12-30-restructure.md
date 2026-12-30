# Restructure and formatting Implementation Plan

> Execute inline with superpowers:executing-plans. No subagents (agreed with the user).

**Goal:** Group mobile code by feature and format both apps, with no behaviour change.

**Spec:** `docs/superpowers/specs/2026-12-30-restructure-design.md` (layouts and rules are there).

**Tech Stack:** Expo 56, React Native, TypeScript, React + Vite, Prettier, ESLint.

## Global Constraints

- No bug fixes. The mobile type-check keeps exactly its 3 errors.
- Relative imports, no path aliases.
- Prettier: double quotes, semicolons, trailing commas, width 100.
- Never stage `.claude-flow/`. Never push or merge.

## Review Focus

- A broken relative import or asset `require` after a move: the bundle must export.
- Case-only path mistakes that work on Windows and fail elsewhere: type-check catches casing.
- Formatting mixed with hand edits: commit 4 is tool output only.

### Task 1: Plan and cleanup

- [ ] `npm ci` in both apps; record the type-check, build and lint baseline.
- [ ] `git rm` the nine empty files, and `Card.tsx` if nothing imports it.
- [ ] Commit docs and deletions.

### Task 2: Move files

- [ ] `git mv` into the spec layouts and update relative imports.
- [ ] Split `types/models.ts` into `features/reports/types.ts` and `features/profile/types.ts`.
- [ ] Verify: type-check shows the same 3 errors; `npx expo export --platform android` succeeds; admin build passes.
- [ ] Commit.

### Task 3: Tooling

- [ ] Root `package.json` (Prettier, `format`, `format:check`), `.prettierrc`, `.prettierignore`, `.editorconfig`, `.gitattributes`, `.gitignore` entry.
- [ ] Mobile: `npx expo install eslint eslint-config-expo -- --save-dev`, `eslint.config.js`, `lint` and `typecheck` scripts.
- [ ] Record lint findings without fixing them. Commit.

### Task 4: Format

- [ ] `npm run format`, then `npm run format:check` and repeat Task 2 verification.
- [ ] Commit.

### Task 5: READMEs

- [ ] Rewrite root and admin READMEs per the spec.
- [ ] `npm run format:check`; commit.
