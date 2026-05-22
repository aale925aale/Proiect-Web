require("dotenv").config({ quiet: true });
const express      = require("express");
const cors         = require("cors");
const helmet       = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit    = require("express-rate-limit");
const { getPool }  = require("./config/db");

const authRoutes    = require("./routes/auth");
const productRoutes = require("./routes/products");
const orderRoutes   = require("./routes/orders");
const reviewRoutes  = require("./routes/reviews");
const contactRoutes = require("./routes/contact");
const userRoutes    = require("./routes/users");

const app = express();

// 1. HELMET
app.use(helmet({
  crossOriginResourcePolicy: { policy: "same-site" },
}));

// 2. CORS
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
}));

// 3. BODY SIZE LIMIT
app.use(express.json({ limit: "50kb" }));

// 4. COOKIE PARSER
app.use(cookieParser());

// 5. RATE LIMITING
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? 10 : 1000,
  message: { error: "Prea multe incercari. Incearca din nou dupa 15 minute." },
});

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? 5 : 1000,
  message: { error: "Prea multe inregistrari. Incearca din nou dupa 15 minute." },
});

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Prea multe mesaje trimise. Incearca din nou dupa 15 minute." },
});

// General limiter — mare pentru dezvoltare, micsoreaza in productie
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? 200 : 2000,
  message: { error: "Prea multe request-uri. Incearca din nou mai tarziu." },
});

app.use("/api/", generalLimiter);
app.use("/api/auth/login",    loginLimiter);
app.use("/api/auth/register", registerLimiter);
app.use("/api/contact", (req, res, next) => {
  if (req.method === "POST") return contactLimiter(req, res, next);
  next();
});

// 6. DEZACTIVEAZA X-POWERED-BY
app.disable("x-powered-by");

// 7. RUTE
app.use("/api/auth",     authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders",   orderRoutes);
app.use("/api/reviews",  reviewRoutes);
app.use("/api/contact",  contactRoutes);
app.use("/api/users",    userRoutes);

// 8. 404
app.use((req, res) => {
  res.status(404).json({ error: "Ruta negasita." });
});

// 9. ERROR HANDLER
app.use((err, req, res, next) => {
  console.error("Eroare neasteptata:", err.message);
  res.status(500).json({ error: "Eroare interna de server." });
});

// START
const PORT = process.env.PORT || 5000;

getPool().then(() => {
  app.listen(PORT, () => console.log(`Server pornit pe portul ${PORT}`));
}).catch(err => {
  console.error("Nu s-a putut porni serverul:", err.message);
});