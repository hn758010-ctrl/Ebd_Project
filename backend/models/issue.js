const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
    category: {
      type: String,
      enum: ["Equipment", "Cleanliness", "Furniture", "Air conditioning", "Other"],
      required: true,
    },
    description: { type: String, required: true },
    status: { type: String, enum: ["open", "resolved"], default: "open" },
    adminNote: { type: String, default: "" }, // written by the admin when resolving
  },
  { timestamps: true }
);

module.exports = mongoose.model("Issue", issueSchema);
