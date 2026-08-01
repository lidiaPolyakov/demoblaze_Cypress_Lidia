export const API_URL = Cypress.env("apiUrl") as string;

export interface ApiCatalogItem {
  id: number;
  title: string;
  price: number;
  cat: string;
  img: string;
  desc: string;
}

// Get laptop catalog.
export function fetchLaptopCatalog(): Cypress.Chainable<ApiCatalogItem[]> {
  return cy
    .request({
      method: "POST",
      url: `${API_URL}/bycat`,
      body: { cat: "notebook" },
    })
    .then((response) => response.body.Items as ApiCatalogItem[]);
}

// Get one product.
export function fetchProduct(id: number): Cypress.Chainable<ApiCatalogItem> {
  return cy
    .request({
      method: "POST",
      url: `${API_URL}/view`,
      body: { id },
    })
    .then((response) => response.body as ApiCatalogItem);
}

// Match app's password encoding.
export function encodePassword(raw: string): string {
  return btoa(raw);
}

// Call login endpoint.
export function login(
  username: string,
  password: string
): Cypress.Chainable<Cypress.Response<unknown>> {
  return cy.request({
    method: "POST",
    url: `${API_URL}/login`,
    body: { username, password: encodePassword(password) },
    failOnStatusCode: false,
  });
}
