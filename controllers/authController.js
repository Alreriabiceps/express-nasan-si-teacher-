const jwt = require("jsonwebtoken");
const Teacher = require("../models/Teacher");
const Student = require("../models/Student");

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET ||
      "your-super-secret-jwt-key-change-this-in-production",
    {
      expiresIn: "7d",
    }
  );
};

// Teacher Registration
const registerTeacher = async (req, res) => {
  try {
    const { name, email, password, subject } = req.body;

    // Check if teacher already exists
    const existingTeacher = await Teacher.findOne({ email });
    if (existingTeacher) {
      return res
        .status(400)
        .json({ message: "Teacher already exists with this email" });
    }

    // Create new teacher
    const teacher = new Teacher({
      name,
      email,
      password,
      subject,
    });

    await teacher.save();

    // Generate token
    const token = generateToken(teacher._id);

    res.status(201).json({
      message: "Teacher registered successfully",
      token,
      teacher: {
        id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        subject: teacher.subject,
      },
    });
  } catch (error) {
    console.error("Teacher registration error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
};

// Teacher Login
const loginTeacher = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find teacher
    const teacher = await Teacher.findOne({ email });
    if (!teacher) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Check password
    const isMatch = await teacher.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate token
    const token = generateToken(teacher._id);

    res.json({
      message: "Teacher logged in successfully",
      token,
      teacher: {
        id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        subject: teacher.subject,
        active: teacher.active,
        status: teacher.status,
      },
    });
  } catch (error) {
    console.error("Teacher login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

// Student Registration
const registerStudent = async (req, res) => {
  try {
    const { name, email, password, grade } = req.body;

    // Check if student already exists
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res
        .status(400)
        .json({ message: "Student already exists with this email" });
    }

    // Create new student
    const student = new Student({
      name,
      email,
      password,
      grade,
    });

    await student.save();

    // Generate token
    const token = generateToken(student._id);

    res.status(201).json({
      message: "Student registered successfully",
      token,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        grade: student.grade,
      },
    });
  } catch (error) {
    console.error("Student registration error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
};

// Student Login
const loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find student
    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Check password
    const isMatch = await student.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate token
    const token = generateToken(student._id);

    res.json({
      message: "Student logged in successfully",
      token,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        grade: student.grade,
      },
    });
  } catch (error) {
    console.error("Student login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

module.exports = {
  registerTeacher,
  loginTeacher,
  registerStudent,
  loginStudent,
};

