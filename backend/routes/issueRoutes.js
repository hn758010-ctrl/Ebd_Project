const express = require("express");
const {
  createIssue,
  getMyIssues,
  deleteIssue,
  getAllIssues,
  resolveIssue,
} = require("../controllers/issueController");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, createIssue);
router.get("/mine", protect, getMyIssues);
router.delete("/:id", protect, deleteIssue);
router.get("/", protect, adminOnly, getAllIssues);
router.put("/:id/resolve", protect, adminOnly, resolveIssue);

module.exports = router;
