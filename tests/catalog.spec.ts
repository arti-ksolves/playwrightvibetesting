import { test, expect } from './fixtures';

const KEYBOARD = { name: 'Mechanical Keyboard', price: 129.99, discount: 10 };

test.describe('Catalog', () => {
  // regression: CATALOG-RC1 — the discount badge claims a percentage off, but
  // the discounted price actually shown divides by 1000 instead of 100, so the
  // real discount is roughly 10x smaller than advertised. See
  // exploration-notes.md (Catalog > Surprises) and test-cases.md (CATALOG-R3,
  // CATALOG-RC1). Expected to FAIL against the current build; expected to PASS
  // once the discount calculation is fixed.
  test('[REGRESSION] CATALOG-RC1: Discounted price matches the advertised discount percentage', async ({
    catalogPage,
  }) => {
    const idealDiscounted = (KEYBOARD.price * (1 - KEYBOARD.discount / 100)).toFixed(2);

    await expect(catalogPage.discountBadge(KEYBOARD.name)).toHaveText(`${KEYBOARD.discount}% OFF`);
    await expect(catalogPage.discountedPrice(KEYBOARD.name)).toHaveText(`$${idealDiscounted}`);
  });
});
