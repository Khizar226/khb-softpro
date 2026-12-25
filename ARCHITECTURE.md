# Architecture

One page, no framework. All data is held in memory and a small data layer keeps it in step with the database.

| File | Purpose |
|---|---|
| `src/app.js` | Screens, calculations, invoice PDF and actions |
| `src/db.js` | Firebase: sign-in, live sync, saving, invoice counter |
| `src/db.demo.js` | Same functions, using browser storage. Used by the public demo. |
| `src/guide.js` | Text of the built-in guide |
| `src/assets.js` | Generated invoice artwork and font data |
| `firestore.rules` | Who can read and change what |
| `tests/` | Browser tests for the full app and the demo |
| `docs/` | Built demo, ready for GitHub Pages |

The build picks one data layer by pointing the `store` import at `db.js` or `db.demo.js`.

## Saving

Screens edit objects in memory and call `save()`. The data layer compares them with the last known server copy and writes only the fields that changed, in one batch. Stock changes are written as increments.

## Live updates

Listeners apply remote changes to the same objects, so an open form never points at an old copy. The screen waits to redraw while someone is typing or has a window open.

## Invoices

- Numbers look like `HC-2026-1225-01`: prefix, date, then a counter for that day, taken in a transaction.
- An order stores its own copy of names and prices, so later price changes never affect it.
- After creation, only `status` and `history` can change. Cancelling returns the stock.

## Using it with your own Firebase project

Permission is needed first (see LICENSE). Put your web app settings in `src/config.js` and your approved Google accounts in `firestore.rules`.
