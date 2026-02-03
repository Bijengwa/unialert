const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

/* ============================
   STUDENT REGISTER
============================ */
exports.registerStudent = async (req, res) => {
  try {
    const { reg_number, name, password } = req.body;

    if (!reg_number || !name || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const existing = await db("students")
      .where({ reg_number })
      .first();

    if (existing) {
      return res.status(400).json({ message: "Student already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [student] = await db("students")
      .insert({
        reg_number,
        name,
        password: hashedPassword
      })
      .returning(["id", "reg_number", "name"]);

    res.status(201).json({
      message: "Student registered successfully",
      student
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


/* ============================
   STUDENT LOGIN
============================ */
exports.loginStudent = async (req, res) => {
  try {
    const { reg_number, password } = req.body;

    const student = await db("students")
      .where({ reg_number })
      .first();

    if (!student) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const validPassword = await bcrypt.compare(password, student.password);

    if (!validPassword) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: student.id, role: "student" },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


/* ============================
   LECTURER REGISTER
============================ */
exports.registerLecturer = async (req, res) => {
  try {
    const { email, name, password } = req.body;

    if (!email || !name || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const existing = await db("lecturers")
      .where({ email })
      .first();

    if (existing) {
      return res.status(400).json({ message: "Lecturer already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [lecturer] = await db("lecturers")
      .insert({
        email,
        name,
        password: hashedPassword
      })
      .returning(["id", "email", "name"]);

    res.status(201).json({
      message: "Lecturer registered successfully",
      lecturer
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


/* ============================
   LECTURER LOGIN
============================ */
exports.loginLecturer = async (req, res) => {
  try {
    const { email, password } = req.body;

    const lecturer = await db("lecturers")
      .where({ email })
      .first();

    if (!lecturer) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const validPassword = await bcrypt.compare(password, lecturer.password);

    if (!validPassword) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: lecturer.id, role: "lecturer" },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
