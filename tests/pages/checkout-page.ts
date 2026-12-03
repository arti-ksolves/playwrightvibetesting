import { type Page, type Locator } from '@playwright/test';

export class CheckoutPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly address: Locator;
  readonly city: Locator;
  readonly zip: Locator;
  readonly email: Locator;
  readonly phone: Locator;
  readonly cardNumber: Locator;
  readonly expiry: Locator;
  readonly cvv: Locator;
  readonly placeOrderButton: Locator;
  readonly confirmationCard: Locator;
  readonly confirmationHeading: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Checkout' });

    // NOTE: exploration-notes.md's Selectors table claims these fields work
    // with page.getByLabel(...), "associated via adjacent <label>". That does
    // NOT hold up — confirmed via an accessibility snapshot of the real page:
    // the <label> elements have no `for` attribute and don't wrap their
    // <input>, so there is no label association at all. Every field's actual
    // accessible name is its placeholder text (e.g. a textbox named "John",
    // not "First Name"). Falling back to getByPlaceholder, per
    // test-authoring.md's locator priority (role/label, then text/placeholder).
    // A real <label for="..."> should be added to the app so these can use
    // getByLabel instead — placeholder text is less stable (a copy change like
    // "e.g. John" would break it) and is reused here only because no better
    // accessible locator currently exists.
    this.firstName = page.getByPlaceholder('John');
    this.lastName = page.getByPlaceholder('Doe');
    this.address = page.getByPlaceholder('123 Main Street');
    this.city = page.getByPlaceholder('New York');
    this.zip = page.getByPlaceholder('10001');
    this.email = page.getByPlaceholder('john@example.com');
    this.phone = page.getByPlaceholder('555-0100');
    this.cardNumber = page.getByPlaceholder('1234 5678 9012 3456');
    this.expiry = page.getByPlaceholder('MM/YY');
    this.cvv = page.getByPlaceholder('123');

    this.placeOrderButton = page.getByRole('button', { name: 'Place Order' });
    this.confirmationCard = page.locator('.confirm-card');
    this.confirmationHeading = page.getByRole('heading', { name: 'Order Placed!' });
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
  }

  async fillValidShippingAndContact() {
    await this.firstName.fill('Jane');
    await this.lastName.fill('Doe');
    await this.address.fill('123 Main Street');
    await this.city.fill('Springfield');
    await this.zip.fill('62704');
    await this.email.fill('jane.doe@example.com');
    await this.phone.fill('555-0199');
  }

  async fillPayment(cardNumber: string, expiry: string, cvv: string) {
    await this.cardNumber.fill(cardNumber);
    await this.expiry.fill(expiry);
    await this.cvv.fill(cvv);
  }

  async placeOrder() {
    await this.placeOrderButton.click();
  }
}
