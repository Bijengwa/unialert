const express = require("express");
const router = express.Router();

const {
  registerStudent,
  loginStudent,
  registerLecturer,
  loginLecturer
} = require("./auth.controller");

router.post("/students/register", registerStudent);
router.post("/students/login", loginStudent);

router.post("/lecturers/register", registerLecturer);
router.post("/lecturers/login", loginLecturer);

module.exports = router;
