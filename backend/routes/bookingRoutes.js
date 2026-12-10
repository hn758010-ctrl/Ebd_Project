const express = require("express");
const { getTakenTimes, createBooking } = require("../controllers/bookingController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/room/:roomId", protect, getTakenTimes);
router.post("/", protect, createBooking);

module.exports = router;
