// Laptop catalog data.
import laptopsFixture from "../../fixtures/laptops.json";
import { fetchLaptopCatalog, fetchProduct } from "../apiClient";

interface FixtureLaptop {
  id: number;
  title: string;
  price: number;
  category: string;
}

const fixtureLaptops = laptopsFixture as FixtureLaptop[];

describe("Laptop catalog API", () => {
  it("/bycat 'notebook' returns exactly the laptops in the fixture (id, title, price)", () => {
    fetchLaptopCatalog().then((liveItems) => {
      expect(liveItems).to.have.length(fixtureLaptops.length);

      fixtureLaptops.forEach((expected) => {
        const actual = liveItems.find((item) => item.id === expected.id);
        expect(actual, `catalog should contain id ${expected.id}`).to.exist;
        expect(actual!.title.trim()).to.eq(expected.title);
        expect(actual!.price).to.eq(expected.price);
      });
    });
  });

  it("/view returns the same price for a single laptop that /bycat reported", () => {
    const laptop = fixtureLaptops[0];

    fetchProduct(laptop.id).then((product) => {
      expect(product.title.trim()).to.eq(laptop.title);
      expect(product.price).to.eq(laptop.price);
    });
  });
});
