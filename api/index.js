// Vercel auto-detects files under /api as serverless functions. This just
// re-exports the same Express app from server.js — vercel.json below routes
// every request (static pages and API calls alike) to this one function,
// and Express's own routing/static middleware handles the rest.
export { default } from "../server.js";
