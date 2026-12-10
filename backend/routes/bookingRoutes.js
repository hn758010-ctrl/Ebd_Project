const express = require("express");
const {
  getTakenTimes,
  createBooking,
  getMyBookings,
  updateBooking,
  deleteBooking,
} = require("../controllers/bookingController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/room/:roomId", protect, getTakenTimes);
router.get("/mine", protect, getMyBookings);
router.post("/", protect, createBooking);
router.put("/:id", protect, updateBooking);
router.delete("/:id", protect, deleteBooking);

module.exports = router;
