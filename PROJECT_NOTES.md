# Dawn Loaf - project notes

## What the app is for
A bakery app. Every morning the baker puts 20 fresh sourdough loaves online, and customers reserve one.
Each customer reserves one loaf per day, identified by the name they type (no accounts).

## Main screens
- Today's loaves (`/`): the 20 loaves for today, with a Reserve button on each free loaf and a name field.
- My reservation (`/#/reservation`): shows the customer's loaf for today, with a cancel button.
- Baker (`/#/baker`): puts today's 20 loaves online, and lists all of today's reservations.

## API endpoints (backend, `/api/bakery`)
- GET `today`: today's date, whether loaves are online, and the loaves (reserved or free).
- POST `reserve`: body `{ loafId, name }`. Reserves one loaf.
- GET `my-reservation?name=`: the customer's reservation for today (or null).
- POST `cancel`: body `{ name }`. Cancels today's reservation.
- GET `baker/reservations`: all of today's reservations.
- POST `baker/publish`: puts today's 20 loaves online (once per day).

## Database tables (public schema)
- `dawn_loaves`: one row per loaf (bake date, loaf number).
- `dawn_reservations`: one row per reserved loaf (loaf, bake date, customer name, time).

## Decisions so far
- First version: the baker presses a button to put loaves online. The automatic 7 o'clock release is not built yet.
- Dates use UTC.
- The baker page has no sign-in yet.
