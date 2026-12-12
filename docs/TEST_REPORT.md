# Test report

Run on 12 December 2026, on Windows 11 with Node.js v22.22.2, at commit `4811eab`.

| Part | Tests | Passed | Failed |
| --- | --- | --- | --- |
| Backend | 142 | 142 | 0 |
| Frontend | 14 | 14 | 0 |

**Backend coverage:** 90.62% of statements, 79.66% of branches, 89.58% of functions and 91.39% of lines.

To run the tests yourself, use `npm run test:coverage` in `backend` and `npm test` in `frontend`.

## What isn't tested

- The frontend tests cover logging in, registering and protected pages. The events, bookings and admin pages were checked by hand in the browser and have no automated tests yet.
- `GET /api/events/all`, `POST /api/events/:id/remove-seats` and searching for `%` or `_` were also checked by hand only.

## Backend coverage by file

```text
% Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   90.62 |    79.66 |   89.58 |   91.39 |
 src               |    92.3 |    66.66 |     100 |   94.59 |
  database.ts      |     100 |       50 |     100 |     100 | 13
  errors.ts        |      75 |       70 |     100 |   81.81 | 26-27
  validation.ts    |     100 |    66.66 |     100 |     100 | 19,21
 src/auth          |   97.43 |    92.85 |     100 |   97.36 |
  auth.service.ts  |    92.3 |    83.33 |     100 |    92.3 | 26
 src/events        |   82.27 |    61.53 |      80 |   83.33 |
  events.routes.ts |    87.5 |      100 |   77.77 |    87.5 | 32,63-65
  ...ts.service.ts |   67.74 |    61.53 |   72.72 |      70 | 19-25,92-106
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 90.62% ( 174/192 )
Branches     : 79.66% ( 47/59 )
Functions    : 89.58% ( 43/48 )
Lines        : 91.39% ( 170/186 )
================================================================================
```

## Backend output

```text
npm notice run backend@1.0.0 npx
npm notice run vitest run --coverage --reporter=verbose

 RUN  v5.1.2 <project>/backend
      Coverage enabled with v8

 ✓ tests/bookings.test.ts > bookings without a token > returns 401: post /api/events/1/book 75ms
 ✓ tests/bookings.test.ts > bookings without a token > returns 401: get /api/bookings/me 26ms
 ✓ tests/bookings.test.ts > bookings without a token > returns 401: post /api/bookings/1/cancel 20ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > saves the booking and reduces the seats available 70ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > records when the booking was made 41ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the price at the time of booking when the event price changes 68ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > allows booking every remaining seat 43ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 400 when tickets is missing 35ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 400 when tickets is zero 32ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 400 when tickets is negative 33ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 400 when tickets is not a whole number 33ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 400 when tickets is text 30ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 400 when tickets is too large for the database 30ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 409 when there are too few seats 38ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 409 when the event is sold out 38ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 409 when the event has started 38ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > never sells more seats than there are 131ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > gives the last seats to only one of two people booking together 63ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > gives the seats back if saving the booking fails 52ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > stops an admin deleting an event once it has been booked 61ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 404 for an unknown event 31ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 400 for an id that is not a number 22ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > lists only the user's own bookings, newest first, with the event 42ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > returns an empty list when the user has no bookings 34ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > marks the booking as cancelled and returns its seats 44ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel the same booking twice 44ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns the seats only once when two cancels arrive together 60ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel once the event has started 50ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > does not let another USER cancel someone's booking 52ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > does not let another ADMIN cancel someone's booking 50ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 29ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns 400 for an id that is not a number 21ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > creates a user and returns their public details 288ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > stores a bcrypt hash instead of the plain password 231ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > does not let someone make themselves an admin 127ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > saves the email in lowercase 128ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > rejects the same email with 409 134ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > rejects the same email in different letter case with 409 125ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > returns 400 and saves nothing when name is missing 13ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > returns 400 and saves nothing when name is blank 8ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > returns 400 and saves nothing when email is missing 6ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > returns 400 and saves nothing when email is invalid 5ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > returns 400 and saves nothing when password is missing 8ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > returns 400 and saves nothing when password is shorter than 8 characters 5ms
 ✓ tests/events.manage.test.ts > POST /api/events > adds an event and returns it 89ms
 ✓ tests/events.manage.test.ts > POST /api/events > allows a free event without a description 19ms
 ✓ tests/events.manage.test.ts > POST /api/events > saves the event code in capitals 17ms
 ✓ tests/events.manage.test.ts > POST /api/events > rejects an event code that is already used 31ms
 ✓ tests/events.manage.test.ts > POST /api/events > rejects an event code that is already used in different letter case 19ms
 ✓ tests/events.manage.test.ts > POST /api/events > returns 400 and saves nothing when code is missing 14ms
 ✓ tests/events.manage.test.ts > POST /api/events > returns 400 and saves nothing when code is blank 7ms
 ✓ tests/events.manage.test.ts > POST /api/events > returns 400 and saves nothing when name is missing 9ms
 ✓ tests/events.manage.test.ts > POST /api/events > returns 400 and saves nothing when venue is missing 12ms
 ✓ tests/events.manage.test.ts > POST /api/events > returns 400 and saves nothing when category is missing 8ms
 ✓ tests/events.manage.test.ts > POST /api/events > returns 400 and saves nothing when date is missing 7ms
 ✓ tests/events.manage.test.ts > POST /api/events > returns 400 and saves nothing when date is invalid 6ms
 ✓ tests/events.manage.test.ts > POST /api/events > returns 400 and saves nothing when price is missing 7ms
 ✓ tests/events.manage.test.ts > POST /api/events > returns 400 and saves nothing when price is negative 7ms
 ✓ tests/events.manage.test.ts > POST /api/events > returns 400 and saves nothing when price is not whole cents 6ms
 ✓ tests/events.manage.test.ts > POST /api/events > returns 400 and saves nothing when seats are missing 8ms
 ✓ tests/events.manage.test.ts > POST /api/events > returns 400 and saves nothing when seats are negative 6ms
 ✓ tests/events.manage.test.ts > POST /api/events > returns 400 and saves nothing when seats are not a whole number 6ms
 ✓ tests/events.manage.test.ts > PUT /api/events/:id > updates every detail that is sent 21ms
 ✓ tests/events.manage.test.ts > PUT /api/events/:id > leaves details that are not sent unchanged 70ms
 ✓ tests/events.manage.test.ts > PUT /api/events/:id > lets an event keep its own code 20ms
 ✓ tests/events.manage.test.ts > PUT /api/events/:id > rejects another event's code: TAKEN 24ms
 ✓ tests/events.manage.test.ts > PUT /api/events/:id > rejects another event's code: taken 23ms
 ✓ tests/events.manage.test.ts > PUT /api/events/:id > does not change the total of existing bookings 31ms
 ✓ tests/events.manage.test.ts > PUT /api/events/:id > returns 400 and changes nothing when name is blank 25ms
 ✓ tests/events.manage.test.ts > PUT /api/events/:id > returns 400 and changes nothing when date is invalid 17ms
 ✓ tests/events.manage.test.ts > PUT /api/events/:id > returns 400 and changes nothing when price is negative 17ms
 ✓ tests/events.manage.test.ts > PUT /api/events/:id > returns 400 and changes nothing when seats are negative 16ms
 ✓ tests/events.manage.test.ts > DELETE /api/events/:id > deletes an event that has no bookings 23ms
 ✓ tests/events.manage.test.ts > DELETE /api/events/:id > keeps an event that has a CONFIRMED booking 23ms
 ✓ tests/events.manage.test.ts > DELETE /api/events/:id > keeps an event that has a CANCELLED booking 35ms
 ✓ tests/events.manage.test.ts > POST /api/events/:id/add-seats > adds the seats to those already available 34ms
 ✓ tests/events.manage.test.ts > POST /api/events/:id/add-seats > counts every request when several arrive at once 81ms
 ✓ tests/events.manage.test.ts > POST /api/events/:id/add-seats > returns 400 and adds nothing when seats is missing 17ms
 ✓ tests/events.manage.test.ts > POST /api/events/:id/add-seats > returns 400 and adds nothing when seats is zero 17ms
 ✓ tests/events.manage.test.ts > POST /api/events/:id/add-seats > returns 400 and adds nothing when seats is negative 17ms
 ✓ tests/events.manage.test.ts > POST /api/events/:id/add-seats > returns 400 and adds nothing when seats is not a whole number 17ms
 ✓ tests/events.manage.test.ts > POST /api/events/:id/add-seats > returns 400 and adds nothing when seats is text 15ms
 ✓ tests/events.manage.test.ts > event ids > returns 404 for an unknown event: put /api/events/:id 16ms
 ✓ tests/events.manage.test.ts > event ids > returns 404 for an unknown event: delete /api/events/:id 12ms
 ✓ tests/events.manage.test.ts > event ids > returns 404 for an unknown event: post /api/events/:id/add-seats 9ms
 ✓ tests/events.manage.test.ts > event ids > returns 400 for an id that is not a number: put /api/events/:id 7ms
 ✓ tests/events.manage.test.ts > event ids > returns 400 for an id that is not a number: delete /api/events/:id 6ms
 ✓ tests/events.manage.test.ts > event ids > returns 400 for an id that is not a number: post /api/events/:id/add-seats 8ms
 ✓ tests/events.browse.test.ts > GET /api/events > returns the details of each event 77ms
 ✓ tests/events.browse.test.ts > GET /api/events > lists only upcoming events, soonest first 29ms
 ✓ tests/events.browse.test.ts > GET /api/events > includes sold-out events 16ms
 ✓ tests/events.browse.test.ts > GET /api/events > returns an empty list when there are no events 12ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > finds events by part of the name 31ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > finds events by part of the venue 33ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > finds events by category, ignoring letter case 33ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > finds events by earliest date 32ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > finds events by latest date 34ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > finds events by date range 35ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > finds events by lowest price 32ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > finds events by highest price 31ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > finds events by price range 32ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > finds events by several filters at once 31ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > finds events by no filters, giving every upcoming event 36ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > finds events by something that matches nothing 33ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > returns 400 when a date is invalid 36ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > returns 400 when a date has no time 35ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > returns 400 when a price is not a number 28ms
 ✓ tests/events.browse.test.ts > GET /api/events/search > returns 400 when a price is negative 30ms
 ✓ tests/seed.test.ts > seedDatabase > creates an admin who can log in 317ms
 ✓ tests/seed.test.ts > seedDatabase > adds upcoming sample events, including a sold-out one 146ms
 ✓ tests/seed.test.ts > seedDatabase > can run again without duplicates or overwriting events 267ms
 ✓ tests/seed.test.ts > seedDatabase > rejects a password that is too short 13ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > returns a token and the public user details 112ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > signs an expiring token holding the id and role of a USER 24ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > signs an expiring token holding the id and role of a ADMIN 22ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > ignores letter case in the email 23ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > returns 401 when the password is wrong 22ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > returns 401 when the email is unknown 17ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > returns 400 when email is missing 9ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > returns 400 when password is missing 4ms
 ✓ tests/events.access.test.ts > who can use the events endpoints > returns 401 without a token: get /api/events 67ms
 ✓ tests/events.access.test.ts > who can use the events endpoints > returns 401 without a token: get /api/events/search 18ms
 ✓ tests/events.access.test.ts > who can use the events endpoints > returns 401 without a token: post /api/events 31ms
 ✓ tests/events.access.test.ts > who can use the events endpoints > returns 401 without a token: put /api/events/:id 16ms
 ✓ tests/events.access.test.ts > who can use the events endpoints > returns 401 without a token: delete /api/events/:id 16ms
 ✓ tests/events.access.test.ts > who can use the events endpoints > returns 401 without a token: post /api/events/:id/add-seats 16ms
 ✓ tests/events.access.test.ts > who can use the events endpoints > returns 403 and changes nothing for a normal user: post /api/events 19ms
 ✓ tests/events.access.test.ts > who can use the events endpoints > returns 403 and changes nothing for a normal user: put /api/events/:id 16ms
 ✓ tests/events.access.test.ts > who can use the events endpoints > returns 403 and changes nothing for a normal user: delete /api/events/:id 17ms
 ✓ tests/events.access.test.ts > who can use the events endpoints > returns 403 and changes nothing for a normal user: post /api/events/:id/add-seats 19ms
 ✓ tests/auth.middleware.test.ts > requireAuth > accepts a token from login and passes on who the user is 124ms
 ✓ tests/auth.middleware.test.ts > requireAuth > returns 401 when there is no Authorization header 11ms
 ✓ tests/auth.middleware.test.ts > requireAuth > returns 401 when the header is not a Bearer token 6ms
 ✓ tests/auth.middleware.test.ts > requireAuth > returns 401 when the token is not a JWT 5ms
 ✓ tests/auth.middleware.test.ts > requireAuth > returns 401 when the token was signed with another secret 5ms
 ✓ tests/auth.middleware.test.ts > requireAuth > returns 401 when the token is unsigned 7ms
 ✓ tests/auth.middleware.test.ts > requireAuth > returns 401 when the token has expired 5ms
 ✓ tests/auth.middleware.test.ts > requireAdmin > lets an admin through 6ms
 ✓ tests/auth.middleware.test.ts > requireAdmin > returns 403 for a logged-in user who is not an admin 5ms
 ✓ tests/auth.middleware.test.ts > requireAdmin > returns 401 when nobody is logged in 4ms
 ✓ tests/setup.test.ts > test setup > can send requests to the Express app 48ms
 ✓ tests/setup.test.ts > test setup > uses the test database 0ms

 Test Files  9 passed (9)
      Tests  142 passed (142)
   Start at  21:45:21
   Duration  18.78s (tests 51%, import 45%, worker 2%, transform 1%)

    Isolate  9 workers spawned · ~220ms startup each (spawn + environment, per file)
             at least ~1.76s faster with isolate: false — reuses workers across files instead of one per file
```

## Frontend output

```text
npm notice run frontend@0.0.0 npx
npm notice run vitest run --reporter=verbose

 RUN  v5.1.2 <project>/frontend

 ✓ src/App.test.tsx > protected pages > sends someone who is not logged in to the login page 160ms
 ✓ src/App.test.tsx > protected pages > keeps someone logged in after a page reload 396ms
 ✓ src/App.test.tsx > protected pages > asks for a new login once the saved one has expired 563ms
 ✓ src/App.test.tsx > protected pages > locks the pages again after logging out 655ms
 ✓ src/App.test.tsx > login page > logs in through the API and opens the events page 565ms
 ✓ src/App.test.tsx > login page > shows the error from the API and stays on the page 465ms
 ✓ src/App.test.tsx > login page > explains when the server cannot be reached 544ms
 ✓ src/App.test.tsx > login page > prevents a second submit while the first is running 580ms
 ✓ src/App.test.tsx > login page > links to the register page 58ms
 ✓ src/App.test.tsx > login page > skips /login for someone already logged in 572ms
 ✓ src/App.test.tsx > login page > skips /register for someone already logged in 592ms
 ✓ src/App.test.tsx > register page > creates the account, then asks the user to log in 696ms
 ✓ src/App.test.tsx > register page > shows the error from the API 733ms
 ✓ src/App.test.tsx > register page > asks for a password of at least 8 characters 5ms

 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  21:45:44
   Duration  9.97s (tests 68%, environment 21%, import 5%, setup 4%, transform 2%)
```
