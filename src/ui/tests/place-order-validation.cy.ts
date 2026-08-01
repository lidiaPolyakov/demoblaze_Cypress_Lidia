import laptopsFixture from "../../fixtures/laptops.json";
import { Laptop } from "../models/laptop";
import CartPage from "../pages/CartPage";
import PlaceOrderModal from "../pages/PlaceOrderModal";
import { loginAsTestUser } from "../session";

const laptops = Laptop.fromFixture(laptopsFixture);

describe("Place order validation", () => {
  beforeEach(() => {
    loginAsTestUser();

    CartPage.clearAll();
    laptops[0].addToCart();

    CartPage.visit();
    CartPage.rowByTitle(laptops[0].title).should("exist");
    CartPage.placeOrder();

    cy.window().then((win) => cy.stub(win, "alert").as("validationAlert"));
  });

  it("blocks placing the order when Name is missing", () => {
    PlaceOrderModal.fill({ name: "", card: "4111111111111111" });
    PlaceOrderModal.clickPurchase();

    cy.get("@validationAlert").should(
      "have.been.calledWith",
      "Please fill out Name and Creditcard."
    );
    cy.get(".sweet-alert").should("not.exist");
  });

  it("blocks placing the order when the credit card is missing", () => {
    PlaceOrderModal.fill({ name: "Jane Doe", card: "" });
    PlaceOrderModal.clickPurchase();

    cy.get("@validationAlert").should(
      "have.been.calledWith",
      "Please fill out Name and Creditcard."
    );
    cy.get(".sweet-alert").should("not.exist");
  });
});
