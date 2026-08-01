import ProductPage from "../pages/ProductPage";
import CartPage from "../pages/CartPage";
import PlaceOrderModal, { CustomerInfo } from "../pages/PlaceOrderModal";

export interface LaptopData {
  id: number;
  title: string;
  price: number;
  category?: string;
}

export class Laptop {
  readonly id: number;
  readonly title: string;
  readonly price: number;
  readonly category: string;

  constructor(data: LaptopData) {
    this.id = Number(data.id);
    this.title = String(data.title).trim();
    this.price = Number(data.price);
    this.category = data.category ?? "notebook";
  }

  // Laptops from fixture data.
  static fromFixture(rows: LaptopData[]): Laptop[] {
    return rows.map((row) => new Laptop(row));
  }

  // Sum of prices.
  static sumPrice(laptops: Laptop[]): number {
    return laptops.reduce((total, laptop) => total + laptop.price, 0);
  }

  // Add this laptop to cart.
  addToCart(): void {
    ProductPage.visit(this.id);
    ProductPage.title().should("contain.text", this.title);
    ProductPage.price().should("eq", this.price);

    cy.window().then((win) => cy.stub(win, "alert").as("addToCartAlert"));
    ProductPage.addToCart();
    cy.get("@addToCartAlert").should("have.been.calledWith", "Product added.");
  }

  // Add every laptop to cart.
  static addAllToCart(laptops: Laptop[]): void {
    laptops.forEach((laptop) => laptop.addToCart());
  }

  // Full purchase flow.
  static purchase(laptops: Laptop[], customer: CustomerInfo): void {
    const additionalTotal = Laptop.sumPrice(laptops);

    CartPage.snapshot().then(({ count: baselineCount, total: baselineTotal }) => {
      Laptop.addAllToCart(laptops);

      CartPage.visit();
      CartPage.waitForRowCount(baselineCount + laptops.length);
      CartPage.total().should("eq", baselineTotal + additionalTotal);

      CartPage.placeOrder();
      PlaceOrderModal.fill(customer);
      PlaceOrderModal.clickPurchase();

      PlaceOrderModal.confirmationDialog()
        .should("contain.text", "Thank you for your purchase!")
        .and("contain.text", `Amount: ${baselineTotal + additionalTotal} USD`)
        .and("contain.text", `Name: ${customer.name}`);

      PlaceOrderModal.acceptConfirmation();
    });
  }
}
