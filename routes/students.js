const express = require("express");
const router = express.Router();
const {
  verifyStudentToken,
  getStudentProfile,
} = require("../controllers/studentController");

// Protected routes (require student authentication)
router.use(verifyStudentToken);

// Student profile
router.get("/profile", getStudentProfile);

module.exports = router;

