const mongoose = require("mongoose");
const Teacher = require("./models/Teacher");
const Student = require("./models/Student");

// Test database connection and models
async function testDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect("mongodb://localhost:27017/nasan-si-sir-test");

    console.log("✅ MongoDB connected successfully");

    // Test Teacher model
    const testTeacher = new Teacher({
      name: "Test Teacher",
      email: "test@teacher.com",
      password: "password123",
      subject: "Mathematics",
    });

    await testTeacher.save();
    console.log("✅ Teacher model works");

    // Test Student model
    const testStudent = new Student({
      name: "Test Student",
      email: "test@student.com",
      password: "password123",
      grade: "12ABM",
    });

    await testStudent.save();
    console.log("✅ Student model works");

    // Clean up test data
    await Teacher.deleteOne({ email: "test@teacher.com" });
    await Student.deleteOne({ email: "test@student.com" });
    console.log("✅ Test data cleaned up");

    console.log("\n🎉 All tests passed! Database is ready.");
  } catch (error) {
    console.error("❌ Test failed:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("📡 Database connection closed");
  }
}

// Run the test
testDatabase();
