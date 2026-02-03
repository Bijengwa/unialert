const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./auth/auth.routes");
const announcementRoutes = require("./announcements/announcement.routes");

const app = express();

app.use(cors());
app.use(express.json());        // ✅ REQUIRED
app.use(express.urlencoded({ extended: true })); // ✅ Add this too

app.use("/api/auth", authRoutes);
app.use("/api/announcements", announcementRoutes);

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server running on port ${process.env.PORT || 5000}`);
});
