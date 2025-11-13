const jwt = require("jsonwebtoken");
const Teacher = require("../models/Teacher");

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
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
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ message: "Token is not valid" });
  }
};

// Toggle teacher active status
const toggleActiveStatus = async (req, res) => {
  try {
    const { active, status } = req.body;
    const teacherId = req.userId;

    const teacher = await Teacher.findById(teacherId);
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    teacher.active = active !== undefined ? active : !teacher.active;
    if (status) {
      teacher.status = status;
    }
    teacher.lastSeen = new Date();

    await teacher.save();

    // Emit to Socket.io if teacher becomes active
    if (teacher.active) {
      const io = req.app.get("io");
      const statusData = {
        teacherId: teacher._id,
        name: teacher.name,
        subject: teacher.subject,
        active: teacher.active,
        status: teacher.status,
        location: teacher.location,
        locationDescription: teacher.locationDescription,
      };
      console.log("Emitting teacherStatusUpdate:", statusData);
      io.to("students").emit("teacherStatusUpdate", statusData);
    } else {
      // Also emit when teacher goes offline
      const io = req.app.get("io");
      const statusData = {
        teacherId: teacher._id,
        name: teacher.name,
        subject: teacher.subject,
        active: teacher.active,
        status: teacher.status,
        location: teacher.location,
        locationDescription: teacher.locationDescription,
      };
      console.log("Emitting teacherStatusUpdate (offline):", statusData);
      io.to("students").emit("teacherStatusUpdate", statusData);
    }

    res.json({
      message: `Teacher ${
        teacher.active ? "activated" : "deactivated"
      } successfully`,
      teacher: {
        _id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        subject: teacher.subject,
        active: teacher.active,
        status: teacher.status,
        location: teacher.location,
        locationDescription: teacher.locationDescription,
      },
    });
  } catch (error) {
    console.error("Toggle active status error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Update teacher location
const updateLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    const teacherId = req.userId;

    const teacher = await Teacher.findById(teacherId);
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    teacher.location = { latitude, longitude };
    teacher.lastSeen = new Date();

    await teacher.save();

    // Emit location update to students if teacher is active
    if (teacher.active) {
      const io = req.app.get("io");
      io.to("students").emit("teacherLocationUpdate", {
        teacherId: teacher._id,
        name: teacher.name,
        subject: teacher.subject,
        location: teacher.location,
        status: teacher.status,
        locationDescription: teacher.locationDescription,
      });
    }

    res.json({
      message: "Location updated successfully",
      location: teacher.location,
    });
  } catch (error) {
    console.error("Update location error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get teacher profile
const getTeacherProfile = async (req, res) => {
  try {
    const teacherId = req.userId;

    const teacher = await Teacher.findById(teacherId)
      .select("-password")
      .lean();
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    res.json({ teacher });
  } catch (error) {
    console.error("Get teacher profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all active teachers (for students)
const getActiveTeachers = async (req, res) => {
  try {
    const activeTeachers = await Teacher.find({ active: true })
      .select(
        "name subject location status lastSeen active locationDescription"
      )
      .sort({ lastSeen: -1 });

    res.json({ teachers: activeTeachers });
  } catch (error) {
    console.error("Get active teachers error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Update teacher status message
const updateStatusMessage = async (req, res) => {
  try {
    const { status } = req.body;
    const teacherId = req.userId;

    if (typeof status !== "string") {
      return res.status(400).json({ message: "Status message is required" });
    }

    const teacher = await Teacher.findById(teacherId);
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    teacher.status = status;
    teacher.lastSeen = new Date();

    await teacher.save();

    const io = req.app.get("io");
    const statusData = {
      teacherId: teacher._id,
      name: teacher.name,
      subject: teacher.subject,
      active: teacher.active,
      status: teacher.status,
      location: teacher.location,
      locationDescription: teacher.locationDescription,
    };

    io.to("students").emit("teacherStatusUpdate", statusData);

    res.json({
      message: "Status updated successfully",
      teacher: {
        _id: teacher._id,
        name: teacher.name,
        subject: teacher.subject,
        active: teacher.active,
        status: teacher.status,
        location: teacher.location,
        locationDescription: teacher.locationDescription,
      },
    });
  } catch (error) {
    console.error("Update status message error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Update teacher location description
const updateLocationDescription = async (req, res) => {
  try {
    const { locationDescription } = req.body;
    const teacherId = req.userId;

    if (typeof locationDescription !== "string") {
      return res
        .status(400)
        .json({ message: "Location description is required" });
    }

    const teacher = await Teacher.findById(teacherId);
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    teacher.locationDescription = locationDescription.trim();
    teacher.lastSeen = new Date();

    await teacher.save();

    const io = req.app.get("io");
    const statusData = {
      teacherId: teacher._id,
      name: teacher.name,
      subject: teacher.subject,
      active: teacher.active,
      status: teacher.status,
      location: teacher.location,
      locationDescription: teacher.locationDescription,
    };

    io.to("students").emit("teacherStatusUpdate", statusData);

    res.json({
      message: "Location description updated successfully",
      teacher: {
        _id: teacher._id,
        name: teacher.name,
        subject: teacher.subject,
        active: teacher.active,
        status: teacher.status,
        location: teacher.location,
        locationDescription: teacher.locationDescription,
      },
    });
  } catch (error) {
    console.error("Update location description error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Update teacher push token
const updatePushToken = async (req, res) => {
  try {
    const { token } = req.body;
    const teacherId = req.userId;

    if (!token) {
      return res.status(400).json({ message: "Push token is required" });
    }

    const teacher = await Teacher.findById(teacherId);
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    teacher.pushToken = token;
    await teacher.save();

    res.json({ message: "Push token updated successfully" });
  } catch (error) {
    console.error("Update push token error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  verifyToken,
  toggleActiveStatus,
  updateLocation,
  getTeacherProfile,
  getActiveTeachers,
  updateStatusMessage,
  updateLocationDescription,
  updatePushToken,
};
