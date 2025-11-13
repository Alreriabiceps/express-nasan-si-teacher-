const express = require("express");
const router = express.Router();
const {
  verifyToken,
  toggleActiveStatus,
  updateLocation,
  getTeacherProfile,
  getActiveTeachers,
  updateStatusMessage,
  updateLocationDescription,
  updatePushToken,
} = require("../controllers/teacherController");

// Protected routes (require authentication)
router.use(verifyToken);

// Teacher profile
router.get("/profile", getTeacherProfile);

// Toggle active status
router.put("/toggle-active", toggleActiveStatus);

// Update location
router.put("/location", updateLocation);

// Update status message
router.put("/status", updateStatusMessage);

// Update location description
router.put("/location-description", updateLocationDescription);

// Update push notification token
router.put("/push-token", updatePushToken);

// Get all active teachers (public route for students)
router.get("/active", getActiveTeachers);

module.exports = router;

