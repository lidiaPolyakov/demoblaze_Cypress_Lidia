const API_URL = Cypress.env("apiUrl") as string;
const USERNAME = Cypress.env("demoblazeUsername") as string;
const PASSWORD = Cypress.env("demoblazePassword") as string;

// Match app's password encoding.
function encodePassword(raw: string): string {
  return btoa(raw);
}

// Log in as test account.
export function loginAsTestUser(): Cypress.Chainable<string> {
  const domain = new URL(Cypress.config("baseUrl") as string).hostname;

  if (!USERNAME || !PASSWORD) {
    throw new Error(
      "Missing demoblaze credentials: set DEMOBLAZE_USERNAME/DEMOBLAZE_PASSWORD in .env (see .env.example)."
    );
  }

  cy.session(
    USERNAME,
    () => {
      cy.request({
        method: "POST",
        url: `${API_URL}/login`,
        body: { username: USERNAME, password: encodePassword(PASSWORD) },
      }).then((response) => {
        const body = response.body as string;
        if (typeof body !== "string" || !body.startsWith("Auth_token")) {
          throw new Error(`Unexpected /login response: ${JSON.stringify(body)}`);
        }
        const token = body.replace("Auth_token: ", "");

        cy.setCookie("tokenp_", token, { domain });
      });
    },
    {
      validate() {
        cy.getCookie("tokenp_").should("exist");
      },
    }
  );

  return cy.getCookie("tokenp_").then((cookie) => cookie!.value);
}

// Log in through the UI login modal.
export function loginFromUi(): string {
  if (!USERNAME || !PASSWORD) {
    throw new Error(
      "Missing demoblaze credentials: set DEMOBLAZE_USERNAME/DEMOBLAZE_PASSWORD in .env (see .env.example)."
    );
  }

  cy.visit("/");

  let modalShown: Promise<void>;
  cy.get("#logInModal").then(($modal) => {
    modalShown = new Cypress.Promise<void>((resolve) => {
      $modal.one("shown.bs.modal", () => resolve());
    });
  });

  cy.get("#login2").click();
  cy.then({ timeout: 10000 }, () => modalShown);

  cy.get("#loginusername").type(USERNAME);
  cy.get("#loginpassword").type(PASSWORD);
  cy.contains("#logInModal button", "Log in").click();

  return USERNAME;
}
