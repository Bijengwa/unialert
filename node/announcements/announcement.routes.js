const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middlewares/auth.middleware");

const {
  createAnnouncement,
  getMyAnnouncements,
  getAllAnnouncementsForStudents,
  updateStudentStatus,
  requestSpecial,
  getMyResponses,
  getAnnouncementResponses
} = require("./announcement.controller");

/* ===============================
   LECTURER ROUTES
================================= */

// Create announcement
router.post("/", verifyToken, createAnnouncement);

// Get lecturer's own announcements
router.get("/my", verifyToken, getMyAnnouncements);


/* ===============================
   STUDENT ROUTES
================================= */

// Get all announcements for students
router.get("/student", verifyToken, getAllAnnouncementsForStudents);

// Get student's own responses
router.get("/student/my-responses", verifyToken, getMyResponses);

// Student respond (attended / missed)
router.post("/:id/status", verifyToken, updateStudentStatus);

// Student request special assessment
router.post("/:id/request-special", verifyToken, requestSpecial);


/* ===============================
   LECTURER RESPONSE VIEW
================================= */

// Lecturer view responses for specific announcement
router.get("/:id/responses", verifyToken, getAnnouncementResponses);


module.exports = router;
