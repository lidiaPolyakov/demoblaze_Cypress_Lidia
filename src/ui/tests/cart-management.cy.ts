import laptopsFixture from "../../fixtures/laptops.json";
import { Laptop } from "../models/laptop";
import CartPage from "../pages/CartPage";
import { loginAsTestUser } from "../session";

const laptops = Laptop.fromFixture(laptopsFixture);

describe("Cart management", () => {
  beforeEach(() => {
    loginAsTestUser();
    CartPage.clearAll();
  });

  it("removes one item and recalculates the total for the remaining item", () => {
    const [first, second] = laptops;

    CartPage.snapshot().then(({ count: baselineCount, total: baselineTotal }) => {
      Laptop.addAllToCart([first, second]);

      CartPage.visit();
      CartPage.waitForRowCount(baselineCount + 2);
      CartPage.total().should("eq", baselineTotal + Laptop.sumPrice([first, second]));

      CartPage.removeItemsByTitle([first.title]);

      CartPage.waitForRowCount(baselineCount + 1);
      CartPage.total().should("eq", baselineTotal + second.price);
      CartPage.rows().should("contain.text", second.title);
    });
  });

  it("removes one of two identical laptops and keeps the other one in the cart", () => {
    const laptop = laptops[0];

    CartPage.snapshot().then(({ count: baselineCount, total: baselineTotal }) => {
      Laptop.addAllToCart([laptop, laptop]);

      CartPage.visit();
      CartPage.waitForRowCount(baselineCount + 2);
      CartPage.total().should("eq", baselineTotal + laptop.price * 2);

      CartPage.removeItemsByTitle([laptop.title]);

      CartPage.waitForRowCount(baselineCount + 1);
      CartPage.total().should("eq", baselineTotal + laptop.price);
      CartPage.rows()
        .should("have.length", baselineCount + 1)
        .and("contain.text", laptop.title);
    });
  });
});
