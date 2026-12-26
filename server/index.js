
import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

// เชื่อมต่อ MySQL
const db = await mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

console.log("MySQL Connected!");

// API สมัครสมาชิก
app.post("/api/register", async (req, res) => {
  try {
    const {
      student_id,
      full_name,
      email,
      password
    } = req.body;

    // ตรวจสอบข้อมูล
    if (!student_id || !full_name || !email || !password) {
      return res.status(400).json({
        message: "กรุณากรอกข้อมูลให้ครบ"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร"
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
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
        student_id.trim(),
        full_name.trim(),
        email.trim().toLowerCase(),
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
app.listen(process.env.PORT || 5000, () => {
  console.log("Server running on port 5000");
});
