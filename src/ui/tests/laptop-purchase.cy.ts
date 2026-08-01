import laptopsFixture from "../../fixtures/laptops.json";
import customerFixture from "../../fixtures/customer.json";
import { Laptop } from "../models/laptop";
import CartPage from "../pages/CartPage";
import { CustomerInfo } from "../pages/PlaceOrderModal";
import { loginAsTestUser } from "../session";

const allLaptops = Laptop.fromFixture(laptopsFixture);
const customer: CustomerInfo = customerFixture;

describe("Laptop purchase", () => {
  beforeEach(() => {
    loginAsTestUser();
  });

  describe("single item", () => {
    const laptops = [allLaptops[0], allLaptops[2], allLaptops[5]];

    beforeEach(() => {
      CartPage.clearAll();
    });

    laptops.forEach((laptop) => {
      it(`buys the "${laptop.title}" end to end`, () => {
        Laptop.purchase([laptop], customer);
      });
    });
  });

  describe("multiple items", () => {
    beforeEach(() => {
      CartPage.clearAll();
    });

    it("buys a basket of 3 different laptops and the cart total equals the sum of their prices", () => {
      const basket = [allLaptops[0], allLaptops[2], allLaptops[4]];
      Laptop.purchase(basket, customer);
    });

    it("buys every laptop in the catalog in a single order", () => {
      Laptop.purchase(allLaptops, customer);
    });
  });
});
