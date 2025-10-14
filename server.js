// si tu utilises Express :
import express from "express";
const app = express();

const PORT = process.env.PORT || 3000;

// ... tes middlewares et routes

// Health (readiness + liveness simple)
app.get("/health", (req, res) => {
  // tu peux ajouter des checks (DB, cache, etc.)
  res.status(200).json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: Date.now(),
  });
});

app.listen(PORT, () => {
  console.log(`API listening on port ${PORT}`);
});
