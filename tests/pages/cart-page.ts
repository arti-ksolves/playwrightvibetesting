import { type Page, type Locator } from '@playwright/test';
import { PRODUCT_IDS } from './catalog-page';

export class CartPage {
  readonly page: Page;
  readonly cartNavLink: Locator;
  readonly cartBadge: Locator;
  readonly subtotal: Locator;
  readonly total: Locator;
  readonly proceedToCheckoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    // page.getByText('Cart') is ambiguous here — it also matches "Add to Cart"
    // buttons, the "Shopping Cart" heading, and the add-to-cart toast message.
    // Verified via an accessibility snapshot: the nav icon has no accessible
    // role/name of its own, so scope by its class instead.
    this.cartNavLink = page.locator('.cart-icon');
    this.cartBadge = page.locator('#cart-count');
    this.subtotal = page.locator('#cart-subtotal');
    this.total = page.locator('#cart-total');
    this.proceedToCheckoutButton = page.getByRole('button', { name: 'Proceed to Checkout' });
  }

  async goto() {
    await this.cartNavLink.click();
  }

  // Cart line items have no accessible name/role; they're scoped by the
  // per-product id the app assigns, same as the catalog's Qty inputs. Takes a
  // product by name (not a raw id) to match CatalogPage's convention — the
  // same PRODUCT_IDS map it owns is reused here, not redefined.
  lineItem(name: string): Locator {
    return this.page.locator(`#cart-item-${PRODUCT_IDS[name]}`);
  }

  qtyInput(name: string): Locator {
    return this.lineItem(name).getByRole('spinbutton');
  }

  lineTotal(name: string): Locator {
    return this.lineItem(name).locator('.cart-item-subtotal');
  }

  removeButton(name: string): Locator {
    return this.lineItem(name).getByRole('button', { name: 'Remove' });
  }

  async setQty(name: string, qty: number) {
    const input = this.qtyInput(name);
    await input.fill(String(qty));
    await input.blur();
  }
}
