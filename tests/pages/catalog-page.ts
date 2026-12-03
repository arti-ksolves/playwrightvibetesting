import { type Page, type Locator } from '@playwright/test';

// Product ids are stable per exploration-notes.md / the app's PRODUCTS data,
// not derivable from the DOM (cards have no accessible name/role of their own).
export const PRODUCT_IDS: Record<string, number> = {
  'Wireless Headphones': 1,
  'USB-C Hub 7-in-1': 2,
  'Mechanical Keyboard': 3,
  'Webcam HD 1080p': 4,
};

export class CatalogPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  productCard(name: string): Locator {
    return this.page.locator('.product-card').filter({ hasText: name });
  }

  qtyInput(name: string): Locator {
    return this.page.locator(`#qty-${PRODUCT_IDS[name]}`);
  }

  addToCartButton(name: string): Locator {
    return this.productCard(name).getByRole('button', { name: 'Add to Cart' });
  }

  // Price/badge elements have no accessible role or label of their own;
  // scoped by class within the card, verified against the app's markup.
  originalPrice(name: string): Locator {
    return this.productCard(name).locator('.price-original');
  }

  discountedPrice(name: string): Locator {
    return this.productCard(name).locator('.price-discounted');
  }

  discountBadge(name: string): Locator {
    return this.productCard(name).locator('.badge-discount');
  }

  async addToCart(name: string, qty: number) {
    await this.qtyInput(name).fill(String(qty));
    await this.addToCartButton(name).click();
  }
}
