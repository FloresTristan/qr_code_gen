import { existsSync } from "node:fs";
export default {
  testDir: "tests",
  reporter: process.env.GITHUB_ACTIONS ? "github" : "list",
  use: {
    baseURL: "http://127.0.0.1:5173",
    launchOptions: {
      executablePath: existsSync("/usr/bin/chromium")
        ? "/usr/bin/chromium"
        : undefined,
    },
  },
  webServer: {
    command: "npm start",
    url: "http://127.0.0.1:5173",
    stdout: "ignore",
    stderr: "pipe",
  },
};
