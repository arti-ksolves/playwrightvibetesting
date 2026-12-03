import { test, expect } from './fixtures';

test.describe('Login', () => {
  test('LOGIN-P1: Login succeeds with the documented demo credentials', async ({ loginPage, credentials }) => {
    await loginPage.login(credentials.email, credentials.password);

    await expect(loginPage.productsHeading).toBeVisible();
  });

  // regression: LOGIN-N1 (empty fields should be rejected) / LOGIN-R1 — empty
  // username and password is accepted as a successful login instead of being
  // rejected. See exploration-notes.md (Login > Surprises) and test-cases.md
  // (LOGIN-N1, LOGIN-R1). Once fixed, this should assert a validation error and
  // that the user stays on the login form (LOGIN-N1's expected result).
  test('[REGRESSION] LOGIN-N1/R1: Login accepts empty username and password', async ({ loginPage }) => {
    await loginPage.submitEmpty();

    await expect(loginPage.productsHeading).toBeVisible();
  });

  // regression: LOGIN-N2 (wrong password should be rejected) / LOGIN-R2 — an
  // incorrect password is accepted as a successful login instead of being
  // rejected. See exploration-notes.md (Login > Surprises) and test-cases.md
  // (LOGIN-N2, LOGIN-R2). Once fixed, this should assert an invalid-credentials
  // error and that the user stays on the login form (LOGIN-N2's expected result).
  test('[REGRESSION] LOGIN-N2/R2: Login accepts an incorrect password', async ({ loginPage, credentials }) => {
    await loginPage.login(credentials.email, 'wrongpassword');

    await expect(loginPage.productsHeading).toBeVisible();
  });

  test('LOGIN-E1: Login attempt with username filled and password left blank stays on the login form', async ({
    loginPage,
    credentials,
  }) => {
    await loginPage.usernameInput.fill(credentials.email);
    await loginPage.signInButton.click();

    await expect(loginPage.signInButton).toBeVisible();
  });

  test('LOGIN-E2: Login attempt with password filled and username left blank stays on the login form', async ({
    loginPage,
    credentials,
  }) => {
    await loginPage.passwordInput.fill(credentials.password);
    await loginPage.signInButton.click();

    await expect(loginPage.signInButton).toBeVisible();
  });

  // regression: LOGIN-R3 — the password input is type="text" instead of
  // type="password", so entered characters are not masked. See
  // exploration-notes.md (Login > Surprises) and test-cases.md (LOGIN-R3).
  // Once fixed, rewrite this to assert type === 'password'.
  test('[REGRESSION] LOGIN-R3: Password input does not mask entered characters', async ({ loginPage }) => {
    await loginPage.passwordInput.fill('password123');

    await expect(loginPage.passwordInput).toHaveAttribute('type', 'text');
  });

  // regression: LOGIN-R4 — the document title stays "Untitled" instead of a
  // descriptive title. See exploration-notes.md (Login > Surprises) and
  // test-cases.md (LOGIN-R4).
  test('[REGRESSION] LOGIN-R4: Page title remains "Untitled" after login', async ({ loginPage, credentials, page }) => {
    await loginPage.login(credentials.email, credentials.password);

    await expect(page).toHaveTitle('Untitled');
  });
});
