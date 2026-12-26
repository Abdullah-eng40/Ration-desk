# AGENTS.md: rules for AI in this project

## 1. About the project
A web app for a welfare desk in Karachi that gives free monthly ration to families who need it.
Volunteers register families, add stock and give out ration. A supervisor checks difficult cases.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/`: pages and screen code, including saving to and loading from the browser.
- `lib/`: business rules. `lib/ration-desk.ts` is the contract.
- `tests/`: one test file for each feature, like `tests/01-families.test.ts`.
- `specs/`: one folder for each feature, like `specs/01-families/`, with `spec.md`, `plan.md` and `tasks.md`.
- Do not edit `CLIENT-BRIEF.md`, `.github/`, `specs/_templates/` or `specs/_example-library-loans/`.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Before any work, read this file and the feature's `spec.md`, `plan.md` and `tasks.md`.
- Do not write feature code until those three files are filled in and committed.
- Do one task at a time. Then stop and tell me how to check it.
- Change only the files that the task needs.
- If a rule is missing or unclear, ask me. Do not guess.
- When a rule changes, update the spec, then the plan and tasks, then the tests, then the code.

## 5. Code rules
- Keep business rules in `lib/` only. Screens call these functions and do not repeat the checks.
- Write small functions with clear names. Use proper TypeScript types, not `any`.
- Every action returns a result. Code in `lib/` shows nothing on the screen.
- No global variables for data. Each desk keeps its own data.
- Read `localStorage` only inside `useEffect` in a `"use client"` page.
- Show errors in clear, simple words.
- Write the rule number in a comment beside the code that follows it, like `// R18`.
- Do not add anything the spec does not ask for.

## 6. Testing rules
- Write tests before code. Run them and see them fail first.
- Every acceptance criterion has its own test, named with its ID, like `R8-a: ...`.
- For every limit, test at the limit, just below it and just above it.
- A test for a refusal also checks that nothing changed.
- Each test makes its own new desk with `createRationDesk()`.
- Never delete or skip a test, use `.only`, or change an expected answer to make it pass.
- If a test looks wrong, check the spec and ask me before changing it.

## 7. Git rules
- Never commit or push straight to `main`. Everything goes in through a pull request.
- One branch for each feature or change, made from an up-to-date `main`, like `feature/01-families`.
- Commit after every task with a short, clear message, like `Task 2: check name, CNIC and phone`.
- Commit in this order: spec, then plan and tasks, then failing tests, then code.
- Do not push or merge. I do that after checking the changes.

## 8. Safety and data
- Use made-up names, CNICs and phone numbers only. The repository is public.
- Never show a full CNIC on the screen.
- Never put passwords, keys or connection strings in code or on GitHub. Keep them in `.env.local`.
- Ask before installing a package or deleting a file.
- Before running a command not listed in section 3, explain it and ask me.
- Use free services only. Never add a paid service or a credit card.

## 9. A task is done when
- Test task: the new tests fail because the feature is not built, and old tests still pass.
- Code task: the task's tests pass and no test that passed before now fails.
- The task's "Done when" check passes and the task is ticked `[x]` in `tasks.md`.
- A feature is done when `npm test` and `npm run build` pass, I have tried it by hand, and the spec status is Done.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
