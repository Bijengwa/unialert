const db = require("../config/db");

/* =========================
   CREATE ANNOUNCEMENT
========================= */
exports.createAnnouncement = async (req, res) => {
  try {
    if (req.user.role !== "lecturer") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { type, topic, venue, time, marks } = req.body;

    if (!type || !topic || !venue || !time) {
      return res.status(400).json({ message: "All required fields must be filled" });
    }

    const [announcement] = await db("announcements")
      .insert({
        lecturer_id: req.user.id,
        type,
        topic,
        venue,
        time,
        marks: marks || null
      })
      .returning("*");

    res.status(201).json({
      message: "Announcement created successfully",
      announcement
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


/* =========================
   GET MY ANNOUNCEMENTS
========================= */
exports.getMyAnnouncements = async (req, res) => {
  try {
    if (req.user.role !== "lecturer") {
      return res.status(403).json({ message: "Access denied" });
    }

    const announcements = await db("announcements")
      .where({ lecturer_id: req.user.id })
      .orderBy("created_at", "desc");

    res.json(announcements);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAllAnnouncementsForStudents = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Access denied" });
    }

    const announcements = await db("announcements")
      .join("lecturers", "announcements.lecturer_id", "lecturers.id")
      .select(
        "announcements.*",
        "lecturers.name as lecturer_name"
      )
      .orderBy("announcements.created_at", "desc");

    res.json(announcements);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateStudentStatus = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Access denied" });
    }

    const announcementId = req.params.id;
    const { status, reason } = req.body;

    if (!["attended", "missed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    if (status === "missed" && !reason?.trim()) {
      return res.status(400).json({ message: "Reason is required when marking as missed" });
    }

    const existing = await db("student_announcements")
      .where({
        student_id: req.user.id,
        announcement_id: announcementId
      })
      .first();

    if (existing) {
      return res.status(400).json({ message: "You already responded to this announcement." });
    }

    await db("student_announcements").insert({
      student_id: req.user.id,
      announcement_id: announcementId,
      status,
      request_reason: status === "missed" ? reason.trim() : null,
      special_requested: false   // or leave as is
    });

    res.json({ message: "Response recorded" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};



exports.requestSpecial = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Access denied" });
    }

    const announcementId = req.params.id;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({ message: "Reason required" });
    }

    await db("student_announcements")
      .where({
        student_id: req.user.id,
        announcement_id: announcementId
      })
      .update({
        special_requested: true,
        request_reason: reason
      });

    res.json({ message: "Special request submitted" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


exports.getAnnouncementResponses = async (req, res) => {
  try {
    if (req.user.role !== "lecturer") {
      return res.status(403).json({ message: "Access denied" });
    }

    const announcementId = req.params.id;

    const responses = await db("student_announcements")
      .join("students", "student_announcements.student_id", "students.id")
      .where("student_announcements.announcement_id", announcementId)
      .select(
        "students.reg_number",
        "students.name",
        "student_announcements.status",
        "student_announcements.special_requested",
        "student_announcements.request_reason",
        "student_announcements.created_at"
      )
      .orderBy("student_announcements.created_at", "desc");

    res.json(responses);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getMyResponses = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Access denied" });
    }

    const responses = await db("announcements")
      .leftJoin("student_announcements", function () {
        this.on("announcements.id", "=", "student_announcements.announcement_id")
           .andOnVal("student_announcements.student_id", "=", req.user.id);
      })
      .select(
        "announcements.id",
        "announcements.type",
        "announcements.topic",
        "announcements.venue",
        "announcements.time",
        "announcements.marks",
        db.raw("COALESCE(student_announcements.status, 'pending') as status"),
        "student_announcements.special_requested",
        "student_announcements.request_reason",
        "student_announcements.created_at as responded_at"
      )
      .whereNotNull("announcements.id") // just in case
      .orderBy("announcements.time", "desc");   // or .orderBy("announcements.created_at", "desc")

    res.json(responses);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
