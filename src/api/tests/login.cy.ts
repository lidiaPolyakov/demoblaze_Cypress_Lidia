// Fake login credentials.
import loginTestData from "../../fixtures/loginTestData.json";
import { login } from "../apiClient";

const validUsername = Cypress.env("demoblazeUsername") as string;
const validPassword = Cypress.env("demoblazePassword") as string;
const { invalidUsername, invalidPassword } = loginTestData;

describe("Login API", () => {
  describe("with correct credentials", () => {
    it("valid username and valid password logs in", () => {
      login(validUsername, validPassword).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.be.a("string").and.match(/^Auth_token: /);
      });
    });
  });

  describe("with incorrect but non-empty credentials", () => {
    it("invalid username and invalid password is rejected", () => {
      login(invalidUsername, invalidPassword).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.deep.eq({ errorMessage: "User does not exist." });
      });
    });

    it("valid username and invalid password is rejected", () => {
      login(validUsername, invalidPassword).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.deep.eq({ errorMessage: "Wrong password." });
      });
    });
  });

  describe("with empty fields", () => {
    it("empty username and empty password fails with a server error", () => {
      login("", "").then((response) => {
        expect(response.status).to.eq(500);
      });
    });

    it("empty username and valid password fails with a server error", () => {
      login("", validPassword).then((response) => {
        expect(response.status).to.eq(500);
      });
    });

    it("valid username and empty password is rejected", () => {
      login(validUsername, "").then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.deep.eq({ errorMessage: "Wrong password." });
      });
    });
  });
});
