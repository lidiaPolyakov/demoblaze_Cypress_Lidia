import { defineConfig } from "cypress";
import * as dotenv from "dotenv";

dotenv.config();

export default defineConfig({
  e2e: {
    baseUrl: "https://www.demoblaze.com",
    specPattern: ["src/api/tests/**/*.cy.ts", "src/ui/tests/**/*.cy.ts"],
    supportFile: false,
    fixturesFolder: "src/fixtures",
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 8000,
    requestTimeout: 10000,
    retries: {
      runMode: 0,
      openMode: 0,
    },
    video: false,
    env: {
      demoblazeUsername: process.env.DEMOBLAZE_USERNAME,
      demoblazePassword: process.env.DEMOBLAZE_PASSWORD,
      apiUrl: "https://api.demoblaze.com",
    },
    setupNodeEvents(_on, _config) {},
  },
});
