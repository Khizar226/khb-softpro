# KHB Softpro

Store management software for HOC Fragrances (House of Cherie), a perfume business that sells fragrance oils wholesale and finished perfumes retail. It replaces spreadsheets and hand-made invoices with one shared system for prices, stock, orders, clients and reports.

**Developed by Khizar Hayat, iTANZ Digital.** Shown with the client's permission.

**[Open the live demo](https://khizar226.github.io/khb-softpro/)** (no account needed)

> All products, prices, clients and sales in this repository are invented. It contains no real business data and is not connected to the live store.

![Dashboard](screenshots/dashboard.png)

## What it does

- **Two ways of selling.** Oil is priced by the gram from a per-kg rate. Finished perfumes have a fixed price per bottle size.
- **Invoices.** Branded A4 PDF with discount, delivery, advance and balance due. Amounts are locked once an invoice is created.
- **Shared and live.** Prices, stock and orders update on every screen as people work.
- **Stock.** Goes down with each sale, comes back when an order is cancelled, and warns when it runs low.
- **Clients and money.** Statements, payments, balances, expenses and a ledger.
- **Reports.** Sales, estimated profit, top products and clients, with CSV export.
- **Price updates.** Load a new price list from a file and review every change before saving.
- **Phone and desktop**, light and dark, with a built-in usage guide.

| New order | Invoice |
|---|---|
| ![New order](screenshots/new-order.png) | ![Invoice](screenshots/invoice.png) |

| Reports | Phone |
|---|---|
| ![Reports](screenshots/reports.png) | ![Phone](screenshots/phone.png) |

## Problems it solves

- **Two people selling the same oil at the same moment.** Stock is saved as a change, not a final number, so both sales count.
- **Duplicate invoice numbers.** Each number comes from a database transaction.
- **Edited invoices.** Database rules refuse any change to items or totals, even from outside the app.
- **Uninvited users.** Only approved Google accounts can read or write anything. The rules enforce this, not just the screens.

## Built with

Plain JavaScript, Firebase (Auth, Firestore, Hosting), esbuild, jsPDF and Playwright. See [ARCHITECTURE.md](ARCHITECTURE.md) for how it fits together.

## Run it

Needs Node.js 20 or newer.

```
npm install
npm run demo
```

Then open `docs/index.html`. The demo needs no account and keeps its data in your browser.

`npm run test:demo` checks the demo in Google Chrome. `npm test` runs the full app with several users against local Firebase emulators, and also needs the Firebase CLI and Java 21 or newer. If Chrome is not in the default Windows location, set `CHROME` to its path.

## License

All rights reserved. You may view this code, but not use, copy or redistribute it. See [LICENSE](LICENSE). Libraries and fonts keep their own licenses, listed in [THIRD-PARTY.md](THIRD-PARTY.md).
