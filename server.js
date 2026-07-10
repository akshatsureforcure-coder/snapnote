import express from "express";
import cors from "cors";
import morgan from "morgan";
import "dotenv/config";

import authRoutes from "./src/routes/auth.js";
import entriesRoutes from "./src/routes/entries.js";
import categoriesRoutes from "./src/routes/categories.js";

const app = express();

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

// Serves the Stitch-exported screens (public/login.html, public/home.html, etc.)
app.use(express.static("public"));

app.use("/api/auth", authRoutes);
app.use("/api/entries", entriesRoutes);
app.use("/api/categories", categoriesRoutes);

app.get("/api/health", (req, res) => res.json({ ok: true }));

// Generic error handler — catches multer errors (e.g. bad file type, too large)
// and anything else thrown synchronously in a route.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
});

const PORT = process.env.PORT || 3001;

// Vercel invokes the exported app directly as a serverless function and
// sets process.env.VERCEL — it never needs (or wants) a listening port.
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Snapnote backend running at http://localhost:${PORT}`);
  });
}

export default app;
