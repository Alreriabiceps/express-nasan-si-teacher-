const jwt = require("jsonwebtoken");
const Student = require("../models/Student");

// Middleware to verify JWT token for students
const verifyStudentToken = (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET ||
        "your-super-secret-jwt-key-change-this-in-production"
    );
    req.studentId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ message: "Token is not valid" });
  }
};

// Get student profile
const getStudentProfile = async (req, res) => {
  try {
    const studentId = req.studentId;

    const student = await Student.findById(studentId).select("-password");
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ student });
  } catch (error) {
    console.error("Get student profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  verifyStudentToken,
  getStudentProfile,
};

