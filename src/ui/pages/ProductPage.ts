class ProductPage {
  private readonly nameSelector: string;
  private readonly priceContainerSelector: string;
  private readonly addToCartButtonSelector: string;
  private readonly addToCartButtonText: string;

  constructor() {
    this.nameSelector = ".name";
    this.priceContainerSelector = ".price-container";
    this.addToCartButtonSelector = ".btn-success";
    this.addToCartButtonText = "Add to cart";
  }

  // Go to product page.
  visit(productId: number): this {
    cy.visit(`/prod.html?idp_=${productId}`);
    return this;
  }

  // Product title element.
  title(): Cypress.Chainable<JQuery<HTMLElement>> {
    return cy.get(this.nameSelector, { timeout: 10000 });
  }

  // Price container element.
  private priceContainer(): Cypress.Chainable<JQuery<HTMLElement>> {
    return cy.get(this.priceContainerSelector, { timeout: 10000 });
  }

  // Parsed numeric price.
  price(): Cypress.Chainable<number> {
    return this.priceContainer()
      .invoke("text")
      .then((text) => {
        const match = text.match(/\$(\d+(?:\.\d+)?)/);
        if (!match) {
          throw new Error(`Could not parse a price out of "${text}"`);
        }
        return Number(match[1]);
      });
  }

  // Click add to cart.
  addToCart(): this {
    cy.contains(this.addToCartButtonSelector, this.addToCartButtonText).click();
    return this;
  }
}

export default new ProductPage();
