const assert = require('node:assert/strict');
const test = require('node:test');
const invoice = require('../lib/invoice');

const discountedRiceAndOil = {
  id: 1002,
  coupon: 'SAVE10',
  total: 963.90,
  items: [
    { sku: 'GRN-001', name: 'Basmati Rice', hsn: '1006', price: 640, qty: 1 },
    { sku: 'OIL-001', name: 'Sunflower Oil', hsn: '1512', price: 190, qty: 2 }
  ]
};

test('invoice caps SAVE10 at 150 and taxes the discounted amount', () => {
  const figures = invoice.computeInvoiceFigures({
    coupon: 'SAVE10',
    items: [{ name: 'Groundnut Oil', hsn: '1508', price: 1120, qty: 2 }]
  });

  assert.equal(figures.discount, 150);
  assert.equal(figures.tax, 104.50);
  assert.equal(figures.total, 2194.50);
});

test('invoice uses the HSN slab for reduced-rate lines without a coupon', () => {
  const figures = invoice.computeInvoiceFigures({
    items: [{ name: 'Ghee', hsn: '0405', price: 100, qty: 1 }]
  });

  assert.equal(figures.rows[0].gstPercent, 12);
  assert.equal(figures.tax, 12);
  assert.equal(figures.total, 112);
});

test('invoice agrees with the ledger for standard-rate lines without a coupon', () => {
  const order = {
    id: 1008,
    total: 590,
    items: [
      { name: 'Tea', hsn: '0902', price: 140, qty: 1 },
      { name: 'Sherbet', hsn: '2106', price: 180, qty: 2 }
    ]
  };

  assert.equal(invoice.computeInvoiceFigures(order).total, order.total);
  assert.doesNotMatch(invoice.render(order), /Accountant Reconciliation Notice/);
});

test('invoice reconciles order 1002 with the ledger and shows the correct per-line GST', () => {
  const figures = invoice.computeInvoiceFigures(discountedRiceAndOil);
  const html = invoice.render(discountedRiceAndOil);

  assert.equal(figures.subtotal, 1020);
  assert.equal(figures.total, discountedRiceAndOil.total);
  assert.equal(figures.discount, 102);
  assert.equal(figures.tax, 45.90);
  assert.equal(figures.cgst, 22.95);
  assert.equal(figures.sgst, 22.95);
  assert.deepEqual(figures.rows.map(row => [row.sku, row.hsn, row.gstPercent, row.line, row.lineTax]), [
    ['GRN-001', '1006', 5, 640, 28.80],
    ['OIL-001', '1512', 5, 380, 17.10]
  ]);
  assert.match(html, /Invoice Total<\/td><td class="r">₹963\.90/);
  assert.match(html, /Total GST\)<\/td><td class="r">₹45\.90/);
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
});

test('invoice still warns when the stored ledger total genuinely differs', () => {
  const html = invoice.render({ ...discountedRiceAndOil, total: 960 });

  assert.match(html, /Accountant Reconciliation Notice/);
});
