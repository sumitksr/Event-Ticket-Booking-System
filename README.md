# Event Ticket Booking System

A full-stack app for finding events and booking tickets, built for the Incubyte TDD kata. People can register, search upcoming events, book tickets and cancel their bookings. Admins can add, edit and delete events, and change how many seats they have.

**Live site:** https://incubyte.sumitksr.xyz (the first load can take up to 120 seconds while the server wakes up)

![The events page](docs/screenshots/events.png)

- [What it does](#what-it-does)
- [Tech stack](#tech-stack)
- [Running it locally](#running-it-locally)
- [API](#api)
- [How the important parts work](#how-the-important-parts-work)
- [Tests](#tests)
- [Screenshots](#screenshots)
- [Known limits](#known-limits)
- [My AI Usage](#my-ai-usage)

## What it does

**Everyone who is logged in can:**

- See all upcoming events, and filter them by name, venue, category, dates and price.
- Choose how many tickets to book and see the total first. The button is disabled when an event is sold out or has started.
- See their own bookings, and cancel one until its event starts.

**Admins can also:**

- Add, edit and delete events. An event that has been booked can't be deleted.
- Add seats, and remove seats that haven't been sold.
- See past events.

## Tech stack

| Part | Tools |
| --- | --- |
| Backend | Node.js, TypeScript, Express 5, Prisma 6, SQLite, Zod, JWT, bcrypt |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router |
| Tests | Vitest, Supertest, React Testing Library |

```text
backend/
  prisma/      database schema, migrations and seed script
  src/auth     register, login and the login checks
  src/events   events and search
  src/bookings booking and cancelling
  tests/       API tests
frontend/src/
  pages/       one file for each page
  events/ bookings/ admin/ auth/   the parts each page uses
  components/ hooks/               shared parts
docs/          test report and screenshots
prompts/       AI chat history
```

## Running it locally

You need [Node.js](https://nodejs.org) 22 and npm. I used 22.22. There is no database to install, because SQLite is a local file.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Create a secret for signing login tokens:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Open `backend/.env` and paste it between the quotes of `JWT_SECRET`. You can also change the admin email and password there. Then create the database, add an admin and some sample events, and start the API:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

The API runs at http://localhost:3000.

### 2. Frontend

In a second terminal, from the project folder:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Register to use the app as a normal user, or log in as the admin with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend/.env`.

## Deployment

> **The first load can be slow.** The backend runs on Render's free plan, which goes to sleep when nobody uses it. If the live site doesn't respond at first, please wait up to 120 seconds for it to wake up, then try again.

| Part | Where | Settings |
| --- | --- | --- |
| Frontend | Vercel | `frontend/vercel.json`, which also sends `/api` calls to the backend |
| Backend | Render | `render.yaml` |
| Database | Turso (hosted SQLite) | `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` on Render |

Render's free plan doesn't keep files between restarts, so the live site can't use a local SQLite file. Each deploy applies new migrations and runs the seed script.

## API

Every route except health, register and login needs the header `Authorization: Bearer <token>`. Errors always look like `{ "error": "What went wrong" }`.

| Route | Who | What it does |
| --- | --- | --- |
| `GET /api/health` | Anyone | Returns `{ "status": "ok" }` while the server is running |
| `POST /api/auth/register` | Anyone | Creates an account |
| `POST /api/auth/login` | Anyone | Returns a token that lasts one day |
| `GET /api/events` | Logged in | Lists upcoming events |
| `GET /api/events/search` | Logged in | Filters by `name`, `venue`, `category`, `from`, `to`, `minPriceCents` and `maxPriceCents` |
| `GET /api/events/all` | Admin | Lists past and upcoming events |
| `POST /api/events` | Admin | Adds an event |
| `PUT /api/events/:id` | Admin | Changes an event |
| `DELETE /api/events/:id` | Admin | Deletes an event that has no bookings |
| `POST /api/events/:id/add-seats` | Admin | Adds seats, for example `{ "seats": 50 }` |
| `POST /api/events/:id/remove-seats` | Admin | Removes unsold seats, for example `{ "seats": 10 }` |
| `POST /api/events/:id/book` | Logged in | Books tickets, for example `{ "tickets": 2 }` |
| `GET /api/bookings/me` | Logged in | Lists your own bookings |
| `POST /api/bookings/:id/cancel` | Owner | Cancels a booking before the event starts |

## How the important parts work

- **No overselling.** Booking uses one database update that says "take 2 seats, but only if at least 2 are left". If two people try to book the last seats together, only one update succeeds. It runs in a transaction, so the seats come back if saving the booking fails.
- **Cancelling works the same way.** The update only applies to a booking that is still confirmed, so its seats can't be returned twice.
- **Prices are whole cents.** This avoids rounding errors. Each booking keeps the total from the time it was made, even if the event's price changes later.
- **Bookings are never deleted.** Cancelling changes the status, which is also why a booked event can't be deleted.
- **Passwords are stored as bcrypt hashes.** Registering always creates a normal user, and admins come from the seed script.

## Tests

```bash
cd backend
npm run test:coverage
```

```bash
cd frontend
npm test
```

All 156 tests pass: 142 for the backend and 14 for the frontend. The backend tests cover 91% of its lines. The full results, and what isn't tested yet, are in the [test report](docs/TEST_REPORT.md).

The backend was built test-first, so its commits are marked `(red)` and `(green)`. The login and register pages began with failing tests too. The events, bookings and admin pages did not: I built those without tests and checked them in the browser.

## Screenshots

| | |
| --- | --- |
| **Search and filters** ![Events filtered by category](docs/screenshots/search.png) | **Booking tickets** ![The booking dialog with a total](docs/screenshots/booking.png) |
| **My bookings** ![A confirmed and a cancelled booking](docs/screenshots/my-bookings.png) | **Managing events** ![The admin page](docs/screenshots/admin.png) |
| **Clear errors** ![The add event form with a duplicate code error](docs/screenshots/admin-error.png) | **Register** ![The register page](docs/screenshots/register.png) |

On a phone:

<img src="docs/screenshots/mobile.png" alt="The events page on a phone" width="300">

## Known limits

- A booking that costs more than about $21 million fails with a general error, because the total doesn't fit in the database column. No seats are lost.
- Login attempts aren't limited, so a public version would need rate limiting.
- bcrypt only uses the first 72 characters of a password.
- Filters are cleared when the page reloads.

## My AI Usage

**Tool:** Claude Code with Claude Opus 5.5. The chat that built this repository is in [`prompts/`](prompts), and can also be [read online](https://claude.ai/code/cshk_01EUKqb1c6KPHeQSVB5wcEKb9JEYSfj5fFJAiqje67fjyr).

**How I used it:**

- **First version.** I first asked Claude to complete the whole assessment in a separate folder. I then decided to start again from scratch in this repository and build it one step at a time.
- **Prompts.** In that first chat I also asked Claude to write the setup commands and the step-by-step prompts for the rebuild, including a first draft of the database design. Many of the longer prompts in this repository's chat started there.
- **Code and tests.** Claude wrote most of the code, tests and commit messages here. For the backend I asked for failing tests first, then for just enough code to make them pass.
- **Checking.** I asked Claude to compare the finished app with the assessment, run the tests and try the app in a browser. I then chose which of the problems it found to fix.
- **Documents.** Claude drafted this README and the test report, and took the screenshots.

**My reflection:**

AI made this project much faster to build, but it worked best when I kept the steps small and made the decisions myself. I went one part at a time: setup, database, login, events, bookings, then the frontend.

For the backend I asked for failing tests first, so there was something to review before any code was written. For the database I started from a design drafted with Claude in the earlier chat, and had it checked against the assessment before anything was created. The design kept money in cents, saved the total price in each booking, and didn't let an event with bookings be deleted.

Overselling was my main worry. I asked for the seat check and the seat update to happen in one step inside a transaction, and for a test where two people try to book the last seats at the same time. I also asked Claude to explain the login tokens, the search filters and what happens when two people book together, because I didn't want code in the project that I couldn't explain.

AI also made mistakes. One frontend test was wrong even though the page was right, and a temporary file ended up in a commit. Near the end I asked for an honest list of what was missing or weak before anything was fixed, and I chose what to fix from it.

The main thing I would change is the frontend testing. I stopped writing tests first partway through it, so the events, bookings and admin pages were checked in the browser but have no automated tests of their own. Next time I would keep the same test-first steps for the whole project.
