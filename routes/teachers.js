const express = require("express");
const router = express.Router();
const {
  verifyToken,
  toggleActiveStatus,
  updateLocation,
  getTeacherProfile,
  getActiveTeachers,
} = require("../controllers/teacherController");

// Protected routes (require authentication)
router.use(verifyToken);

// Teacher profile
router.get("/profile", getTeacherProfile);

// Toggle active status
router.put("/toggle-active", toggleActiveStatus);

// Update location
router.put("/location", updateLocation);

// Get all active teachers (public route for students)
router.get("/active", getActiveTeachers);

module.exports = router;

