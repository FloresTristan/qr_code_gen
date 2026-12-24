// Chromium can load the static favicon after networkidle. Keep tracking
// queries, requests with bodies, and all script-initiated fetches.
export function trackRequests(page) {
  const icon = new URL("/mark.svg", page.url()).href;
  const requests = [];
  page.on("request", (request) => {
    if (
      request.url() === icon &&
      request.method() === "GET" &&
      ["image", "other"].includes(request.resourceType())
    )
      return;
    requests.push(request.url());
  });
  return requests;
}
