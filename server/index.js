
import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import multer from "multer";
import path from "node:path";
import { mkdirSync } from "node:fs";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const uploadDirectory = path.join(__dirname, "uploads");

mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const filename = `${crypto.randomUUID()}${extension}`;

    callback(null, filename);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },
  fileFilter: (_req, file, callback) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(new Error("รองรับเฉพาะ JPG, PNG และ WebP"));
    }

    callback(null, true);
  }
});

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
  ],
  credentials: true
}));

app.use(express.json());
app.use("/uploads", express.static(uploadDirectory));

const sessions = new Map();
const sessionDurationMs = 24 * 60 * 60 * 1000;
const sessionMaxAgeSeconds = sessionDurationMs / 1000;

function createSession(user) {
  const token = crypto.randomBytes(32).toString("hex");

  sessions.set(token, {
    user,
    expiresAt: Date.now() + sessionDurationMs
  });

  return token;
}

function getSessionToken(req) {
  const cookies = req.headers.cookie?.split(";") ?? [];
  const sessionCookie = cookies.find((cookie) =>
    cookie.trim().startsWith("student_market_session=")
  );
  return sessionCookie?.trim().slice("student_market_session=".length);
}

function setSessionCookie(res, token) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `student_market_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${sessionMaxAgeSeconds}${secure}`
  );
}

function clearSessionCookie(res) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `student_market_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`
  );
}

function requireLogin(req, res, next) {
  const token = getSessionToken(req);
  const session = token && sessions.get(token);

  if (!session || session.expiresAt <= Date.now()) {
    if (token) {
      sessions.delete(token);
    }

    return res.status(401).json({
      message: "กรุณาเข้าสู่ระบบใหม่"
    });
  }

  req.user = session.user;
  next();
}

const productCategories = [
  "อุปกรณ์การเรียน",
  "อิเล็กทรอนิกส์",
  "เสื้อผ้า",
  "หนังสือ",
  "อื่น ๆ"
];

// เชื่อมต่อ MySQL
let db = null;
let databaseStatus = "disconnected";

try {
  db = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });
  databaseStatus = "connected";
  console.log("MySQL Connected!");
} catch (error) {
  databaseStatus = "error";
  if (error.code === "AUTH_SWITCH_PLUGIN_ERROR") {
    console.error(
      "MySQL connection failed: database account uses an authentication plugin that mysql2 cannot support.",
      error.message
    );
  } else {
    console.error("MySQL connection failed:", error.message);
  }
}

// ตรวจสอบสถานะฐานข้อมูล
app.get("/api/health", (_req, res) => {
  res.status(db ? 200 : 503).json({
    database: databaseStatus
  });
});

app.get("/api/products", requireLogin, async (_req, res) => {
  try {
    if (!db) {
      return res.status(503).json({
        message: "ระบบฐานข้อมูลไม่พร้อมใช้งาน"
      });
    }

    const [rows] = await db.execute(`
      SELECT id, name, description, price, category,
             \`condition\`, image, seller_id, created_at
      FROM products
      ORDER BY created_at DESC, id DESC
    `);

    const products = rows.map((row) => ({
      id: Number(row.id),
      name: row.name,
      description: row.description,
      price: Number(row.price),
      category: row.category,
      condition: row.condition,
      image: row.image,
      sellerId: Number(row.seller_id),
      createdAt: row.created_at
    }));

    res.json({ products });
  } catch (error) {
    console.error("Get products error:", error);
    res.status(500).json({
      message: "ไม่สามารถดึงรายการสินค้าได้"
    });
  }
});


app.post(
  "/api/products",
  requireLogin,
  upload.single("image"),
  async (req, res) => {
    try {
      if (!db) {
        return res.status(503).json({
          message: "ระบบฐานข้อมูลไม่พร้อมใช้งาน"
        });
      }

      const {
        name,
        description,
        price,
        category,
        condition
      } = req.body ?? {};
      console.log("PRODUCT BODY:", req.body);
      console.log("PRODUCT FILE:", req.file);

      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 150 ||
        typeof description !== "string" ||
        !description.trim() ||
        description.trim().length > 2000 ||
        !Number.isInteger(Number(price)) ||
        Number(price) <= 0 ||
        !productCategories.includes(category) ||
        (condition !== "มือหนึ่ง" && condition !== "มือสอง") ||
        !req.file
      ) {
        return res.status(400).json({
          message: "ข้อมูลสินค้าไม่ถูกต้อง หรือไม่ได้เลือกรูปภาพ"
        });
      }

      const imagePath = `/uploads/${req.file.filename}`;

      const [result] = await db.execute(
        `INSERT INTO products
         (seller_id, name, description, price, category, \`condition\`, image)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          name.trim(),
          description.trim(),
          Number(price),
          category,
          condition,
          imagePath
        ]
      );

      const [rows] = await db.execute(
        `SELECT id, name, description, price, category,
                \`condition\`, image, seller_id, created_at
         FROM products
         WHERE id = ?
         LIMIT 1`,
        [result.insertId]
      );

      const row = rows[0];

      const product = {
        id: Number(row.id),
        name: row.name,
        description: row.description,
        price: Number(row.price),
        category: row.category,
        condition: row.condition,
        image: row.image,
        sellerId: Number(row.seller_id),
        createdAt: row.created_at
      };

      res.status(201).json({
        message: "ลงขายสินค้าสำเร็จ",
        product
      });

    } catch (error) {
      console.error("Create product error:", error);

      res.status(500).json({
        message: "ไม่สามารถบันทึกสินค้าได้"
      });
    }
  }
);


app.post("/api/login", async (req, res) => {
  try {
    if (!db) {
      return res.status(503).json({
        message: "ระบบฐานข้อมูลไม่พร้อมใช้งาน กรุณาตรวจสอบการเชื่อมต่อ MySQL"
      });
    }

    const { identifier, password } = req.body ?? {};
    if (
      typeof identifier !== "string" ||
      typeof password !== "string" ||
      !identifier.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "กรุณากรอกอีเมลหรือรหัสนักศึกษา และรหัสผ่าน"
      });
    }

    const normalizedIdentifier = identifier.trim();
    const email = normalizedIdentifier.toLowerCase();
    const [users] = await db.execute(
      `SELECT id, student_id, full_name, email, password, role
       FROM users
       WHERE email = ? OR student_id = ?
       LIMIT 1`,
      [email, normalizedIdentifier]
    );

    const user = users[0];
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "อีเมล/รหัสนักศึกษา หรือรหัสผ่านไม่ถูกต้อง"
      });
    }

    const now = Date.now();
    for (const [token, session] of sessions) {
      if (session.expiresAt <= now) {
        sessions.delete(token);
      }
    }

    const publicUser = {
      id: user.id,
      student_id: user.student_id,
      full_name: user.full_name,
      email: user.email,
      role: user.role ?? "student"
    };
    const token = createSession(publicUser);
    setSessionCookie(res, token);

    res.json({
      message: "เข้าสู่ระบบสำเร็จ",
      user: publicUser
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "เกิดข้อผิดพลาดในระบบ"
    });
  }
});

app.get("/api/me", requireLogin, (req, res) => {
  res.json({
    user: req.user
  });
});

app.post("/api/logout", (req, res) => {
  const token = getSessionToken(req);
  if (token) {
    sessions.delete(token);
  }
  clearSessionCookie(res);
  res.json({ message: "ออกจากระบบสำเร็จ" });
});

// API สมัครสมาชิก
app.post("/api/register", async (req, res) => {
  try {
    if (!db) {
      return res.status(503).json({
        message: "ระบบฐานข้อมูลไม่พร้อมใช้งาน กรุณาตรวจสอบการเชื่อมต่อ MySQL"
      });
    }

    const {
      student_id,
      full_name,
      email,
      password
    } = req.body;

    if (!student_id || !full_name || !email || !password) {
      return res.status(400).json({
        message: "กรุณากรอกข้อมูลให้ครบ"
      });
    }

    const trimmedStudentId = String(student_id).trim();
    const trimmedFullName = String(full_name).trim();
    const trimmedEmail = String(email).trim().toLowerCase();

    if (!trimmedStudentId || !trimmedFullName || !trimmedEmail) {
      return res.status(400).json({
        message: "กรุณากรอกข้อมูลให้ครบ"
      });
    }

    if (trimmedStudentId.length > 20) {
      return res.status(400).json({
        message: "รหัสนักศึกษาต้องไม่เกิน 20 ตัวอักษร"
      });
    }

    if (trimmedFullName.length > 150) {
      return res.status(400).json({
        message: "ชื่อ-นามสกุลต้องไม่เกิน 150 ตัวอักษร"
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        message: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร"
      });
    }

    if (trimmedEmail.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return res.status(400).json({
        message: "รูปแบบอีเมลไม่ถูกต้อง"
      });
    }

    // เข้ารหัสรหัสผ่าน
    const hashedPassword = await bcrypt.hash(password, 12);

    // บันทึกสมาชิก
    await db.execute(
      `INSERT INTO users
       (student_id, full_name, email, password)
       VALUES (?, ?, ?, ?)`,
      [
         trimmedStudentId,
         trimmedFullName,
         trimmedEmail,
        hashedPassword
      ]
    );

    res.status(201).json({
      message: "สมัครสมาชิกสำเร็จ"
    });

  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "อีเมลหรือรหัสนักศึกษานี้ถูกใช้งานแล้ว"
      });
    }

    console.error(error);

    res.status(500).json({
      message: "เกิดข้อผิดพลาดในระบบ"
    });
  }
});

// เริ่ม Server
const port = process.env.SERVER_PORT || process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
