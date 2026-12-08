# tuh-doo
(https://kanbanboardtodolist.web.app/)

A giant, scrollable Christmas tree for your tasks. Each task has its own painted ornament. Hang it at the roots, move it onto the branches when you start, and bring it to the star when you finish. The app uses React 19, Vite, SCSS, Firebase Authentication and Cloud Firestore.

## Run locally

Development and verification used Node.js 22.12. From the repository root, install the locked dependencies and start the guest board.

```sh
npm ci
npm run dev:guest
```

Open the local address printed by Vite. Guest mode works independently of Firebase. A fresh browser starts with six editable example tasks. Changes, including an intentionally empty board, persist in that browser at the same origin.

### Try accounts with local emulators

With the Firebase CLI and a Java runtime installed, run these commands in two terminals.

```sh
# Terminal 1
npm run emulators
```

```sh
# Terminal 2
npm run dev:emulator
```

Use a loopback address and create a test account in the sign-in dialog. The dedicated emulator configuration uses the demo project `demo-tuh-doo-qa`, Auth on port 19099 and Firestore on port 18080. The local rules give each signed-in user access to their own document. Emulator data lasts for the lifetime of the emulator process by default.

### Use a configured Firebase project

`npm run dev` uses the Firebase web configuration in the local Vite environment. This mode reads and writes the selected project's account documents. It requires Email/Password sign-in, Firestore and owner-scoped access to `users/{uid}`.

The existing environment keys are `VITE_API_KEY`, `VITE_AUTH_DOMAIN`, `VITE_PROJECT_ID`, `VITE_STORAGE_BUCKET`, `VITE_MESSAGING_SENDER_ID` and `VITE_APP_ID`. Missing required configuration leaves guest mode available.

## Using the tree

- Click any present at the base to open **Add task**. Its editor starts in To Do and accepts a title, priority, optional notes and a label. Click or tap an ornament to open its task.
- The tree grows from **To Do** by the fireplace, through **In Progress** above the city, up to **Completed** in the stars. The green crown directly beneath the gold star also holds In Progress ornaments. Use the star, skyline and house in the header to travel to a level. Scrolling or picking up an ornament takes control back immediately.
- Drag an ornament by its glass, cap or title. Release anywhere in **To Do** or **In Progress** to hang it. A drop over the room or sky lands on the nearest branch in that section. If the spot is crowded, the ornament settles nearby. The other ornaments stay put.
- Hold near the top or bottom edge to scroll. Moving closer to the edge scrolls faster. You can also use the wheel while holding an ornament. Drop it on the gold star to complete the task. The star fits the actual wrapped names and grows when they need more room. The green branches keep their size.
- Drag a completed name back to either active section to reopen the task. Its original ornament appears as you lift it. Tap or click a name to edit it. With a name focused, use Space to pick it up or Enter to edit.
- With the cap focused, press Space or Enter to pick up. Up and Down change stages. Left and Right adjust the horizontal placement. Shift with an arrow key moves the pin within the current branch. Press Space or Enter to drop, or Escape to cancel.
- **Find tasks** searches titles, notes and labels and can filter by priority. The region headings show matching and total counts. Tree progress includes all tasks.
- A saved completion lights the star and starts a short shower of candy canes. Reduced motion and switching off **Ambient effects** give static completion feedback. Click or keyboard-activate the topper and colored strand lights to change their glow. The wordmark wakes the lights. Use the sun or moon to switch themes.

## Persistence and existing accounts

Guest boards use the versioned localStorage key `tuh-doo:guest:v1`. Signing in opens the account's separate board. Signing out restores the guest board. New accounts begin empty. Firebase's authentication observer restores a signed-in session on refresh.

Legacy Firestore documents keep their original path, `users/{uid}`. The reader understands the original `tasks`, `inProgressTasks` and `completedTasks` arrays of strings. Duplicate titles and their positions are preserved. A deterministic ID identifies each old entry until its first saved change. New tasks use independent generated IDs.

Reading a legacy document performs no migration write. On the first explicit saved change, a Firestore transaction checks the last confirmed snapshot, writes rich task records under `enchantedBoard` version 1, updates the three string arrays for legacy readers, and preserves unrelated document fields. The existing `username` and `isLight` values are respected. In the original UI, `isLight: true` selected the dark stylesheet.

Active ornaments save their horizontal and vertical positions as fractions of their branch area under `enchantedBoard.attachments`. Filtering preserves those positions. Older string-only boards receive repeatable starting positions, and numbered hooks from earlier versions are translated into coordinates. The next task change saves the new format.

Saves wait for a successful load and acknowledgement. A stale session must reload and review its change. Unsupported records, invalid guest JSON and inconsistent rich records are surfaced as errors while their stored contents are preserved. Account boards still use one Firestore document per user, so Firestore's document-size limit applies. Account saves require connectivity. Failed changes can be retried or explicitly discarded during the current session. Closing the tab can lose a pending draft.

## Project structure

| Location | Responsibility |
| --- | --- |
| `src/data/` | Task operations, document formats, local storage, conflict detection, session state and the React workspace hook |
| `src/firebase.js` | Lazy-loaded Firebase Auth and transaction adapters |
| `src/components/` | Tree regions, illustrated branches, task ornaments, gift controls and accessible dialogs |
| `src/scss/` | Day and night colors, responsive layout, lighting and interaction motion |
| `tests/` | Node tests for task behavior, board ordering, migration, account isolation, failure recovery and emulator settings |

DM Sans is bundled locally through Fontsource. The tree, gifts and painted ornaments use SVG and CSS. A task’s stable ID determines its ornament, including after a reload or a move. The drag overlay renders the same ornament and title at their original size.

## Checks

```sh
npm run lint
npm test
npm run build
```

The automated suite runs against in-memory repositories and storage doubles. The production build is written to `dist/`. Use `npm run preview` to serve that build locally.

Run `npx playwright install chromium` once, then `npm run test:drag` for the browser checks. They start a local guest board and exercise mouse and emulated touch pickup, continuous scrolling to and from the star, free placement, cancellation, refresh and crowded branches. To use an installed copy of Google Chrome, set `PLAYWRIGHT_CHANNEL=chrome`.
