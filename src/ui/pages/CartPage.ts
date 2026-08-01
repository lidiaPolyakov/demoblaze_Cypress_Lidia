class CartPage {
  private readonly tableBodySelector: string;
  private readonly rowSelector: string;
  private readonly totalSelector: string;
  private readonly deleteLinkText: string;
  private readonly placeOrderButtonText: string;
  private readonly orderModalSelector: string;

  constructor() {
    this.tableBodySelector = "#tbodyid";
    this.rowSelector = "#tbodyid tr";
    this.totalSelector = "#totalp";
    this.deleteLinkText = "Delete";
    this.placeOrderButtonText = "Place Order";
    this.orderModalSelector = "#orderModal";
  }

  // Go to cart page.
  visit(): this {
    cy.visit("/cart.html");
    return this;
  }

  // Cart row elements.
  rows(): Cypress.Chainable<JQuery<HTMLElement>> {
    return cy.get(this.rowSelector);
  }

  // Current row count.
  rowCount(): Cypress.Chainable<number> {
    return cy.get(this.tableBodySelector).then(($tbody) => $tbody.find("tr").length);
  }

  // Wait for rows to loaded.
  private waitForStableRowCount(settleMs = 1500): Cypress.Chainable<number> {
    let lastCount = -1;
    let stableSince = Date.now();

    return cy.get(this.tableBodySelector, { timeout: 15000 + settleMs }).should(($tbody) => {
      const current = $tbody.find("tr").length;
      if (current !== lastCount) {
        lastCount = current;
        stableSince = Date.now();
      }
      expect(Date.now() - stableSince, "cart row count has stopped changing").to.be.gte(settleMs);
    }).then(($tbody) => $tbody.find("tr").length);
  }

  // Wait for exact row count.
  waitForRowCount(count: number, settleMs = 1000): this {
    let lastCount = -1;
    let stableSince = Date.now();

    cy.get(this.rowSelector, { timeout: 15000 + settleMs }).should(($rows) => {
      const current = $rows.length;
      if (current !== lastCount) {
        lastCount = current;
        stableSince = Date.now();
      }
      expect(current, `cart row count reaches ${count}`).to.eq(count);
      expect(Date.now() - stableSince, "cart row count has stayed there").to.be.gte(settleMs);
    });

    return this;
  }

  // Row matching a title.
  rowByTitle(title: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return cy.contains(this.rowSelector, title);
  }

  // Delete rows by title.
  removeItemsByTitle(titles: string[]): this {
    this.visit();
    this.waitForStableRowCount();

    titles.forEach((title) => {
      cy.get(this.tableBodySelector).then(($tbody) => {
        const present = $tbody.find("tr").toArray().some((row) => row.textContent?.includes(title));
        if (present) {
          this.rowByTitle(title).contains("a", this.deleteLinkText).click();
          this.waitForStableRowCount();
        }
      });
    });

    return this;
  }

  // Empty the cart.
  clearAll(attemptsLeft = 20): this {
    this.visit();
    this.waitForStableRowCount();
    this.deleteFirstRowIfPresent(attemptsLeft);
    return this;
  }

  // Delete first row if any.
  private deleteFirstRowIfPresent(attemptsLeft: number): void {
    cy.get(this.tableBodySelector).then(($tbody) => {
      if ($tbody.find("tr").length === 0) {
        return;
      }
      if (attemptsLeft <= 1) {
        throw new Error("Could not clear the cart: rows still remained after retrying.");
      }

      this.rows().first().contains("a", this.deleteLinkText).click();
      this.waitForStableRowCount();
      this.deleteFirstRowIfPresent(attemptsLeft - 1);
    });
  }

  // Cart total.
  total(): Cypress.Chainable<number> {
    return cy
      .get(this.totalSelector)
      .invoke("text")
      .then((text) => Number(text.trim()));
  }

  // Current count and total.
  snapshot(): Cypress.Chainable<{ count: number; total: number }> {
    this.visit();
    this.waitForStableRowCount();
    return this.rowCount().then((count) => this.total().then((total) => ({ count, total })));
  }

  // Open order modal.
  placeOrder(): this {
    let modalShown: Promise<void>;
    cy.get(this.orderModalSelector).then(($modal) => {
      modalShown = new Cypress.Promise<void>((resolve) => {
        $modal.one("shown.bs.modal", () => resolve());
      });
    });

    cy.contains("button", this.placeOrderButtonText).click();

    cy.then({ timeout: 10000 }, () => modalShown);

    return this;
  }
}

export default new CartPage();
