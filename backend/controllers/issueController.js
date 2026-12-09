const Issue = require("../models/issue");
const Room = require("../models/room");

// POST /api/issues  - a student reports a problem in a room
const createIssue = async (req, res) => {
  const { roomId, category, description } = req.body;

  if (!roomId || !category || !description) {
    return res.status(400).json({ message: "Room, category and description are required" });
  }

  const room = await Room.findById(roomId);
  if (!room) {
    return res.status(404).json({ message: "Room not found" });
  }

  const issue = await Issue.create({
    user: req.user._id,
    room: room._id,
    category,
    description,
  });
  res.status(201).json(issue);
};

// GET /api/issues/mine  - the logged-in student's reports
const getMyIssues = async (req, res) => {
  const issues = await Issue.find({ user: req.user._id })
    .populate("room", "name building")
    .sort({ createdAt: -1 });
  res.json(issues);
};

// DELETE /api/issues/:id  - a student withdraws their report while it is still open
const deleteIssue = async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue || issue.user.toString() !== req.user._id.toString()) {
    return res.status(404).json({ message: "Report not found" });
  }
  if (issue.status !== "open") {
    return res.status(400).json({ message: "A resolved report cannot be withdrawn" });
  }

  await issue.deleteOne();
  res.json({ message: "Report withdrawn" });
};

// GET /api/issues  (admin) - every report, open ones first
const getAllIssues = async (req, res) => {
  const issues = await Issue.find()
    .populate("user", "name email")
    .populate("room", "name building")
    .sort({ status: 1, createdAt: -1 }); // "open" comes before "resolved"
  res.json(issues);
};

// PUT /api/issues/:id/resolve  (admin) - mark a report as resolved with a note
const resolveIssue = async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) {
    return res.status(404).json({ message: "Report not found" });
  }

  issue.status = "resolved";
  issue.adminNote = req.body.adminNote || "";
  await issue.save();

  res.json(issue);
};

module.exports = { createIssue, getMyIssues, deleteIssue, getAllIssues, resolveIssue };
