# Test Approach

## 1. What I considered essential to test

With limited time, I prioritised by **cost of failure** rather than by counting features. For an e-commerce store, a bug is most expensive when it silently takes money incorrectly or blocks a purchase entirely. That gives a clear ranking:

| Priority | What it covers | Why it earns a place in a small suite |
| --- | --- | --- |
| **1. Buying a laptop, end to end** | Product page → add to cart → cart → place order → confirmation | This is the revenue path. If it breaks, the business stops earning. Nothing else in the suite matters more. |
| **2. Cart total arithmetic** | Total equals the sum of item prices, for one item and for several | A wrong total is worse than an outage: it doesn't look broken, so it ships, and every affected order is a financial error and a support ticket. |
| **3. Cart updates** | Removing an item recalculates the total; removing one of two identical items keeps the other | Removal is where cart state bugs concentrate — quantity handling and identity of duplicate rows are classic sources of over-charging. |
| **4. Login contract** | `POST /login` across valid, invalid, and empty credential combinations | Login is the gate to everything else and is explicitly named in the brief. Auth failures are also a security surface, so the negative cases matter as much as the happy path. |
| **5. Place Order validation** | Missing Name and missing Credit card each block the order | The last step before payment. Validation that fails open lets through orders that can't be fulfilled. |
| **6. Catalog data integrity** | Live `/bycat` and `/view` match the committed fixture | Every UI test is built on this fixture. Without this check, a catalog change upstream would surface as a confusing UI failure instead of a clear "your test data is stale". |

### The resulting coverage

| Spec | Tests | Scenarios |
| --- | --- | --- |
| `ui/login.cy.ts` — UI | 1 | Logs in through the login modal with valid credentials and verifies the welcome message shows the username. |
| `ui/laptop-purchase.cy.ts` — UI | 5 | Buys each of 3 representative laptops end to end (distinct brands and price points); buys a 3-item basket; buys the entire 6-laptop catalog in one order. Every case asserts the confirmation receipt's amount and name. |
| `ui/cart-management.cy.ts` — UI | 2 | Removes one of two different laptops and verifies the total recalculates; removes one of two *identical* laptops and verifies the other survives. |
| `ui/place-order-validation.cy.ts` — UI | 2 | Empty Name and empty Credit card are each rejected with the app's alert, and no confirmation dialog appears. |
| `api/login.cy.ts` — API | 6 | Valid credentials; unknown user; wrong password; empty username; empty username with valid password; valid username with empty password. |
| `api/catalog.cy.ts` — API | 2 | The live "notebook" category matches the fixture on id, title and price; a single product's price agrees between `/bycat` and `/view`. |

## 2. What I deliberately did not test, and why

The brief named two flows: login and buying a laptop. I covered those properly rather than covering more ground thinly. Not covered:

- **Guest.** Outside the login flow, and untestable regardless — the anonymous cart is one globally shared bucket.
- **Logout.**
- **Catalog pagination.** Exercised manually, and it is **broken**: paging with a category filter active silently drops the filter.
- **Closing the Place Order modal.**
- **Cart contents persisting after navigating away from the cart and back.**
- **Load and performance.**
- **Race conditions.** Concurrent changes to the same cart — two sessions at once, or a double-clicked Add to cart. The backend's own read-after-write lag makes deterministic assertions here impractical.
- **Security.** Token tampering, cross-account cart access, injection — beyond the login contract the brief asked for.

## 3. How I designed the tests

- **TypeScript.** A typo in test code does not always crash — it can quietly pass. A misspelled property in an assertion compares `undefined` with `undefined` and goes green, so the test reports success while checking nothing. TypeScript catches this before the run starts.

- **API and UI kept apart.** `src/api/` never opens a browser; `src/ui/` drives the real site. Each keeps its own helpers. A red API test points at the backend, a red UI test at the page.

- **What goes where.** Data questions go to the API, customer behaviour to the UI.
  - **Product catalog — API.** Checking that the laptop category returns laptop products only is a data question, and far faster to ask the API than to count products on screen.
  - **Place Order validation — UI only.** The app never sends the order to the server. `purchaseOrder()` checks Name and Credit card in the browser, then empties the cart and shows a popup. There is no purchase endpoint, so the UI is the only place to test it.

- **Page Object Model.** Selectors and methods for each page live in a page object.

- **API helper functions.** `apiClient.ts` wraps requests in named functions — `fetchLaptopCatalog()`, `fetchProduct(id)`, `login()` — so each URL and body is written once.

- **Fixtures.** `src/fixtures/` holds the test data.

- **Credentials in `.env`.** Never committed, read through `Cypress.env()`. A committed `.env.example` shows which values to fill in. No password in the code.

- **Logging in through the API.** The purchase tests log in with a request, because being logged in is a starting condition for them, not what they test. Login itself has its own tests.

- **Cleanup after runs.** Each test removes what it added.

## 4. Defects and Bugs found in the application

These were all discovered by testing:

- **Pagination ignores the category filter.** Filter to Laptops, then click Next or Previous, and the following page comes back unfiltered — phones and monitors appear. In the app's `index.js`, the Next and Previous handlers call `POST /pagination` with only a cursor id and no category.

- **Placing an order does not create an order.** A success message is shown and a `deletecart` call is triggered, but nothing is ever sent to the server as an order — so it looks like a purchase while nothing really happens.

- **The Place Order form has no input help and no card validation.** Country, month and year are plain text fields, with no dropdowns, suggestions or date picker. The credit card field accepts any text — the only check is that it is not empty.

- **Elements have no `data-testid` attributes.** Tests have to rely on ids, CSS classes and visible text, which change far more often than a dedicated test hook would.

## 5. Known gaps and what can be improved

- **Log in, add to cart, then log out** and verify the cart no longer contains the user's items.
- **Increase coverage.**
- **Improve naming of variables and methods.**

## 6. AI Tool Usage Disclosure

I identified the essential user flows to cover: login and the laptop purchase flow, and instructed Claude to write Cypress test cases for them. Throughout the project, I made the architecture and design decisions: the programming language (TypeScript), the project structure, the Page Object Model approach, the fixtures file structure, the API/UI test separation, the authentication strategy. I gave the AI direct instructions to implement these decisions, actively reviewed its output at every step, and corrected it when needed, including reverting changes that broke tests.

I also used the Context7 MCP tool to have the AI verify its work against best practices rather than relying on assumptions.

I used the AI to help draft the README. The Test-Approach document I wrote myself, and only asked the AI to rephrase the wording.

All version control (git) was handled by me directly, without AI involvement.
