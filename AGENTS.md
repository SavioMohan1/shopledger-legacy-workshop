# ShopLedger

ShopLedger is a CommonJS Node.js and Express 4 app with a plain HTML, CSS, and JavaScript UI. It stores demo data in a local JSON file.

- `server.js` serves the UI, mounts the API routers, and handles printable invoices.
- `routes/` exposes product, order, customer, pricing, and report endpoints.
- `lib/` handles inventory, checkout pricing, coupons, tax, orders, dates, credit balances, invoices, reports, and JSON persistence.
- `config.js` holds shop, tax, coupon, and server settings.

Run `npm install --no-package-lock`, then `npm start` for the local app at `http://localhost:3000`. Run `node --test` for the test suite.

- Write characterization tests before changing behavior.
- Limit production changes to the module or modules addressed by the selected ticket.
- Keep tests in memory and away from `data/db.json`. Reproduce in a separate app copy.
- Add no dependencies. Leave the generated lockfile and demo database changes out of the commit.
