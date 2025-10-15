import express from "express";
import session from "express-session";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import dotenv from "dotenv";

import db from "./config/Database.js";
import "./models/associations.js";

// Routes
import AuthRoute from "./routes/AuthRoute.js";
import CategorieRoute from "./routes/CategorieRoute.js";
import OrderRoute from "./routes/OrderRoute.js";
import ProductRoute from "./routes/ProductRoute.js";
import SupplierRoute from "./routes/SupplierRoute.js";
import UserRoute from "./routes/UserRoute.js";
import SliderRoute from "./routes/SliderRoute.js";
import TransactionRoute from "./routes/TransactionRoute.js";
import CartRoute from "./routes/CartRoute.js";

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Config environment
const FRONTEND_DOMAIN = process.env.FRONTEND_DOMAIN; // https://apotik.podadeveloper.com
const SESSION_SECRET = process.env.SESSION_SECRET;
const PORT = process.env.PORT || 5000;

// ===== Multer untuk upload gambar =====
const fileStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "images")),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const fileFilter = (req, file, cb) => {
  if (["image/png", "image/jpg", "image/jpeg"].includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

app.use("/images", express.static(path.join(__dirname, "images")));
app.use(multer({ storage: fileStorage, fileFilter }).array("image", 3));

// ===== Middleware =====
app.set("trust proxy", 1);
app.use(cookieParser());
app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,     
      sameSite: "none",  
      maxAge: 1000 * 60 * 60 * 24 * 3, // 3 hari
    },
  })
);

app.use(
  cors({
    origin: FRONTEND_DOMAIN,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  })
);

app.use(express.json());

// ===== Routes =====
app.get("/", (req, res) => {
  res.status(200).json({ message: "Welcome to the API Apotik" });
});

app.use(UserRoute);
app.use(AuthRoute);
app.use(SupplierRoute);
app.use(ProductRoute);
app.use(CategorieRoute);
app.use(OrderRoute);
app.use(CartRoute);
app.use(SliderRoute);
app.use(TransactionRoute);

// ===== Error handling =====
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json(err);
    }
    return res.status(400).json({ message: err.message });
  } else if (err) {
    return res.status(500).json({ message: "Internal Server Error" });
  }
  next();
});

// ===== Start server =====
const startServer = async () => {
  try {
    await db.authenticate();
    console.log("Database connected...");
    await db.sync();
    app.listen(PORT, () =>
      console.log(`Server up and running on port ${PORT}`)
    );
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
};

startServer();
