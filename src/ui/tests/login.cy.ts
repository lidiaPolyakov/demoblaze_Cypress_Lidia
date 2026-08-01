import { loginFromUi } from "../session";

describe("Login", () => {
  it("logs in and shows a welcome message for the user", () => {
    const username = loginFromUi();

    cy.get("#nameofuser").should("be.visible").and("contain.text", `Welcome ${username}`);
  });
});
