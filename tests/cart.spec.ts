import { test, expect } from './fixtures';

// Mirrors the app's own (buggy) calcDiscountedBuggy() in app.js, so the
// expected values here are computed the same way the app computes them,
// rather than hand-rounded and risking a mismatch from floating-point math.
function calcDiscountedBuggy(price: number, discountPct: number): string {
  return (price * (1 - discountPct / 1000)).toFixed(2);
}

const KEYBOARD = { name: 'Mechanical Keyboard', price: 129.99, discount: 10 };
const WEBCAM = { name: 'Webcam HD 1080p', price: 59.99, discount: 25 };
const USB_HUB = { name: 'USB-C Hub 7-in-1', price: 34.99, discount: 15 };

test.describe('Cart', () => {
  test('CART-P1: Adding a product updates the nav Cart badge', async ({ catalogPage, cartPage }) => {
    await catalogPage.addToCart(KEYBOARD.name, 1);

    await expect(cartPage.cartBadge).toHaveText('1');
  });

  test('CART-P2: Cart page lists an added item with correct unit price and line total', async ({
    catalogPage,
    cartPage,
  }) => {
    await catalogPage.addToCart(KEYBOARD.name, 1);
    await cartPage.goto();

    const unitPrice = calcDiscountedBuggy(KEYBOARD.price, KEYBOARD.discount);

    await expect(cartPage.lineItem(KEYBOARD.name)).toContainText(`$${unitPrice} each`);
    await expect(cartPage.lineTotal(KEYBOARD.name)).toHaveText(`$${unitPrice}`);
  });

  test('CART-P3: Order Summary reflects Subtotal, flat shipping, and Total for a freshly added cart', async ({
    catalogPage,
    cartPage,
  }) => {
    await catalogPage.addToCart(KEYBOARD.name, 1);
    await cartPage.goto();

    const unitPrice = Number(calcDiscountedBuggy(KEYBOARD.price, KEYBOARD.discount));
    const expectedTotal = (unitPrice + 4.99).toFixed(2);

    await expect(cartPage.subtotal).toHaveText(`$${unitPrice.toFixed(2)}`);
    await expect(cartPage.total).toHaveText(`$${expectedTotal}`);
  });

  test('CART-E2: Cart with multiple distinct products sums all line totals in Subtotal', async ({
    catalogPage,
    cartPage,
  }) => {
    await catalogPage.addToCart(KEYBOARD.name, 1);
    await catalogPage.addToCart(WEBCAM.name, 1);
    await cartPage.goto();

    const keyboardPrice = Number(calcDiscountedBuggy(KEYBOARD.price, KEYBOARD.discount));
    const webcamPrice = Number(calcDiscountedBuggy(WEBCAM.price, WEBCAM.discount));
    const expectedSubtotal = (keyboardPrice + webcamPrice).toFixed(2);

    await expect(cartPage.subtotal).toHaveText(`$${expectedSubtotal}`);
  });

  // regression: CART-R1 — a negative quantity set on the catalog flows straight
  // into the cart and produces negative money, instead of being rejected or
  // clamped to a minimum of 1. See exploration-notes.md (Cart > Surprises) and
  // test-cases.md (CART-R1).
  test('[REGRESSION] CART-R1: Negative quantity from the catalog produces a negative cart total', async ({
    catalogPage,
    cartPage,
  }) => {
    await catalogPage.addToCart(USB_HUB.name, -5);
    await cartPage.goto();

    await expect(cartPage.cartBadge).toHaveText('-5');

    const unitPrice = Number(calcDiscountedBuggy(USB_HUB.price, USB_HUB.discount));
    const expectedLineTotal = (unitPrice * -5).toFixed(2);

    await expect(cartPage.lineTotal(USB_HUB.name)).toHaveText(`$${expectedLineTotal}`);
    await expect(cartPage.subtotal).toHaveText(`$${expectedLineTotal}`);
  });

  // regression: CART-N1/N2 — editing the cart's quantity spinbutton directly to
  // 0 or a negative number is accepted with no clamp or validation, instead of
  // being rejected. See test-cases.md (CART-N1, CART-N2).
  test('[REGRESSION] CART-N1/N2: Cart quantity spinbutton accepts 0 and negative values', async ({
    catalogPage,
    cartPage,
  }) => {
    await catalogPage.addToCart(KEYBOARD.name, 1);
    await cartPage.goto();

    await cartPage.setQty(KEYBOARD.name, 0);
    await expect(cartPage.cartBadge).toHaveText('0');

    await cartPage.setQty(KEYBOARD.name, -3);
    await expect(cartPage.cartBadge).toHaveText('-3');
  });

  // regression: CART-R2 — changing a line's quantity in the cart does not
  // recalculate that line's total or the Order Summary; both stay frozen at the
  // values computed when the item was first added. See exploration-notes.md
  // (Cart > Surprises) and test-cases.md (CART-R2).
  test('[REGRESSION] CART-R2: Changing quantity in the cart does not recalculate totals', async ({
    catalogPage,
    cartPage,
  }) => {
    await catalogPage.addToCart(KEYBOARD.name, 1);
    await cartPage.goto();

    const originalLineTotal = await cartPage.lineTotal(KEYBOARD.name).textContent();
    const originalSubtotal = await cartPage.subtotal.textContent();
    const originalTotal = await cartPage.total.textContent();

    await cartPage.setQty(KEYBOARD.name, 3);

    // The badge does recalculate (it has its own, separate code path) —
    // included to show the quantity change really did register somewhere.
    await expect(cartPage.cartBadge).toHaveText('3');
    await expect(cartPage.lineTotal(KEYBOARD.name)).toHaveText(originalLineTotal ?? '');
    await expect(cartPage.subtotal).toHaveText(originalSubtotal ?? '');
    await expect(cartPage.total).toHaveText(originalTotal ?? '');
  });

  // regression: catalog discount math divides by 1000 instead of 100 (see
  // exploration-notes.md, Catalog > Surprises / test-cases.md CATALOG-R3), and
  // that same buggy calculation also feeds the Cart's displayed unit price.
  test('[REGRESSION] Cart unit price reflects the buggy discount calculation, not the advertised percentage', async ({
    catalogPage,
    cartPage,
  }) => {
    await catalogPage.addToCart(KEYBOARD.name, 1);
    await cartPage.goto();

    // Buggy (actual): price * (1 - discount / 1000) -> ~1% off, not 10% off.
    const actualUnitPrice = calcDiscountedBuggy(KEYBOARD.price, KEYBOARD.discount);

    await expect(cartPage.lineTotal(KEYBOARD.name)).toHaveText(`$${actualUnitPrice}`);
  });
});
