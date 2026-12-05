# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Replace the pending capability cards with route-specific React views for activities, teams, leaderboard, and workouts. Keep API access in the shared client, display loading, empty, success, and accessible error states, and use the existing Vite `/api` proxy.
- Logic tier decision: Keep Express routes thin and put validation, data lookup, aggregation, and recommendation logic in `octofitService.ts`. Return deliberate 4xx responses for invalid IDs or missing users/teams, with route-level error handling preventing cast errors from becoming 500 responses.
- Data tier decision: Define required Mongoose schemas for users, teams, activities, and workouts, add the team members default, and seed representative linked records. The seed must preserve unrelated records and remain idempotent.
- Activity tracking approach: Validate `userId`, `teamId`, `type`, and `minutes` before model creation; verify that both ObjectIds are well formed and reference existing records; compute positive `points` and set `occurredAt`. Serialize the stored user and team IDs in API responses and support list retrieval.
- Team management approach: Require `name` and `mascot`, default `members` to an empty array, and accept valid member ObjectIds. Return team creation/listing payloads with members preserved.
- Leaderboard approach: Aggregate activity points by team, sort descending, and assign a 1-based rank. Each entry will expose `teamName`, `totalPoints`, and `rank`.
- Workout suggestions approach: Look up the user by decoded email and recent activity. Match the most relevant workout to the user's recent activity type or fitness goal, include an explanatory `reason`, and return a deliberate 4xx for an unknown email.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Verifies Mongoose-required fields, defaults, relationships, seed coverage, and idempotency. Current failures indicate incomplete schema validation; the seed test itself passes.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Verifies activity/team validation and creation, leaderboard ranking, and workout suggestions. Current failures indicate incomplete service behavior: `501` responses for activity/team writes, an empty leaderboard, and missing workout reasons.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Verifies route rendering, loading and empty states, accessible error alerts, and the Mona workout-suggestion request. All current cases fail because route components remain pending placeholders.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Verifies the Express/TypeScript implementation compiles without emitting output.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Verifies React/TypeScript types and the Vite production bundle.
