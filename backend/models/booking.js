const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
    date: { type: String, required: true }, // "YYYY-MM-DD"
    startTime: { type: String, required: true }, // "HH:MM", 24-hour
    endTime: { type: String, required: true }, // "HH:MM", 24-hour
    attendees: { type: Number, required: true, min: 1 },
    purpose: { type: String, default: "" }, // e.g. "BINF 503 project meeting"
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
