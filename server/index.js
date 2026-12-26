
import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
  ]
}));

app.use(express.json());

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
