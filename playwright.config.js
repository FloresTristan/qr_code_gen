import { existsSync } from "node:fs";
export default {
  testDir: "tests",
  use: {
    baseURL: "http://127.0.0.1:8000",
    launchOptions: {
      executablePath: existsSync("/usr/bin/chromium")
        ? "/usr/bin/chromium"
        : undefined,
    },
  },
  webServer: {
    command: "npm start",
    url: "http://127.0.0.1:8000",
    stdout: "ignore",
    stderr: "pipe",
  },
};
