const express = require("express");
const cors = require("cors");
const contactRoutes = require("./routes/contactRoutes");
const adminRoutes = require("./routes/adminRoutes");
const contentRoutes = require("./routes/contentRoutes");
require("dotenv").config();

const app = express();

const staticOrigins = [
  "https://portfolio-application1.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  process.env.CLIENT_URL,
].filter(Boolean);

function isAllowedOrigin(origin) {
  if (!origin) return true;
  const normalized = origin.replace(/\/$/, "");
  if (staticOrigins.includes(normalized)) return true;
  // Any Vercel preview or production deployment
  if (/^https:\/\/([a-z0-9-]+\.)*vercel\.app$/i.test(normalized)) return true;
  return false;
}

const corsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      callback(null, true);
    } else {
      console.warn("CORS blocked origin:", origin);
      callback(null, false);
    }
  },
  methods: "GET,POST,PUT,DELETE,OPTIONS",
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

app.use((err, req, res, next) => {
  if (err && err.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Payload too large. Maximum request size is 50MB.",
    });
  }
  next(err);
});

app.get("/", (req, res) => {
  res.send("<h1>Welcome To Portfolio1 Application Server</h1>");
});

app.get("/health", (req, res) => {
  res.json({ success: true, message: "ok" });
});

app.use("/contact", contactRoutes);
app.use("/admin", adminRoutes);
app.use("/content", contentRoutes);

const PORT = process.env.PORT || 9004;
app.listen(PORT, "0.0.0.0", () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
