const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true }, // e.g. "B2.104"
    building: { type: String, required: true, trim: true }, // e.g. "Building B"
    floor: { type: Number, required: true },
    capacity: { type: Number, required: true, min: 1 },
    equipment: [{ type: String, trim: true }], // e.g. ["Whiteboard", "Screen"]
    description: { type: String, default: "" },
    isAvailable: { type: Boolean, default: true }, // admin can close a room for booking
  },
  { timestamps: true }
);

module.exports = mongoose.model("Room", roomSchema);
