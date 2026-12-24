import { test, expect } from "@playwright/test";
test("temporary CI failure check for issue 4", () => {
  expect("failure probe").toBe("pass");
});
