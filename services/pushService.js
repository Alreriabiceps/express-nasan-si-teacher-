const { Expo } = require("expo-server-sdk");
const Teacher = require("../models/Teacher");

const expo = new Expo();

const chunkAndSend = async (messages = []) => {
  const chunks = expo.chunkPushNotifications(messages);
  for (const chunk of chunks) {
    try {
      await expo.sendPushNotificationsAsync(chunk);
    } catch (error) {
      console.error("Error sending push notification chunk:", error);
    }
  }
};

const buildMessage = ({ token, title, body, data }) => ({
  to: token,
  sound: "default",
  title,
  body,
  data,
  priority: "high",
});

const sendNotificationToTeacher = async ({
  teacherId,
  title,
  body,
  data = {},
}) => {
  try {
    const teacher = await Teacher.findById(teacherId).select("pushToken name");
    if (!teacher?.pushToken) {
      return;
    }

    if (!Expo.isExpoPushToken(teacher.pushToken)) {
      console.warn(
        `Push token for teacher ${teacherId} is not a valid Expo token`
      );
      return;
    }

    const message = buildMessage({
      token: teacher.pushToken,
      title,
      body,
      data,
    });

    await chunkAndSend([message]);
  } catch (error) {
    console.error("Failed sending push notification:", error);
  }
};

const sendStudentPingNotification = async ({ teacherId, studentName }) => {
  await sendNotificationToTeacher({
    teacherId,
    title: "Student Ping",
    body: `${studentName || "A student"} is looking for you.`,
    data: { type: "studentPing", studentName },
  });
};

const sendStudentAudioPingNotification = async ({ teacherId, studentName }) => {
  await sendNotificationToTeacher({
    teacherId,
    title: "Sound Alert Requested",
    body: `${studentName || "A student"} sent a sound alert.`,
    data: { type: "studentAudioPing", studentName },
  });
};

module.exports = {
  sendStudentPingNotification,
  sendStudentAudioPingNotification,
};


