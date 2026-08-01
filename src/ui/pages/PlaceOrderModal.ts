export interface CustomerInfo {
  name: string;
  country?: string;
  city?: string;
  card: string;
  month?: string;
  year?: string;
}

class PlaceOrderModal {
  private readonly modalSelector: string;
  private readonly nameSelector: string;
  private readonly countrySelector: string;
  private readonly citySelector: string;
  private readonly cardSelector: string;
  private readonly monthSelector: string;
  private readonly yearSelector: string;
  private readonly purchaseButtonText: string;
  private readonly confirmationSelector: string;
  private readonly confirmationOkButtonText: string;

  constructor() {
    this.modalSelector = "#orderModal";
    this.nameSelector = "#name";
    this.countrySelector = "#country";
    this.citySelector = "#city";
    this.cardSelector = "#card";
    this.monthSelector = "#month";
    this.yearSelector = "#year";
    this.purchaseButtonText = "Purchase";
    this.confirmationSelector = ".sweet-alert";
    this.confirmationOkButtonText = "OK";
  }

  // Fill order form.
  fill(customer: CustomerInfo): this {
    if (customer.name !== undefined) {
      cy.get(this.nameSelector).clear();
      if (customer.name) cy.get(this.nameSelector).type(customer.name);
    }
    if (customer.country !== undefined) {
      cy.get(this.countrySelector).clear();
      if (customer.country) cy.get(this.countrySelector).type(customer.country);
    }
    if (customer.city !== undefined) {
      cy.get(this.citySelector).clear();
      if (customer.city) cy.get(this.citySelector).type(customer.city);
    }
    if (customer.card !== undefined) {
      cy.get(this.cardSelector).clear();
      if (customer.card) cy.get(this.cardSelector).type(customer.card);
    }
    if (customer.month !== undefined) {
      cy.get(this.monthSelector).clear();
      if (customer.month) cy.get(this.monthSelector).type(customer.month);
    }
    if (customer.year !== undefined) {
      cy.get(this.yearSelector).clear();
      if (customer.year) cy.get(this.yearSelector).type(customer.year);
    }
    return this;
  }

  // Click purchase.
  clickPurchase(): this {
    cy.contains(`${this.modalSelector} button`, this.purchaseButtonText).click();
    return this;
  }

  // Confirmation alert element.
  confirmationDialog(): Cypress.Chainable<JQuery<HTMLElement>> {
    return cy.get(this.confirmationSelector, { timeout: 10000 }).should("be.visible");
  }

  // Click OK.
  acceptConfirmation(): this {
    cy.contains(`${this.confirmationSelector} button`, this.confirmationOkButtonText).click();
    return this;
  }
}

export default new PlaceOrderModal();
