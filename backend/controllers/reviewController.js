const Review = require("../models/review");
const Booking = require("../models/booking");
const Room = require("../models/room");

// GET /api/reviews/room/:roomId  - a room's reviews and its average rating
const getRoomReviews = async (req, res) => {
  const reviews = await Review.find({ room: req.params.roomId })
    .populate("user", "name")
    .sort({ createdAt: -1 });

  let average = 0;
  if (reviews.length > 0) {
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    average = Math.round((total / reviews.length) * 10) / 10; // one decimal, e.g. 4.3
  }

  res.json({ reviews, average, count: reviews.length });
};

// POST /api/reviews  - a student who has booked the room reviews it
const createReview = async (req, res) => {
  const { roomId, rating, comment } = req.body;

  if (!roomId || !rating) {
    return res.status(400).json({ message: "Room and rating are required" });
  }
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be from 1 to 5 stars" });
  }

  const room = await Room.findById(roomId);
  if (!room) {
    return res.status(404).json({ message: "Room not found" });
  }

  const hasBooked = await Booking.findOne({ room: room._id, user: req.user._id });
  if (!hasBooked) {
    return res.status(403).json({ message: "You can only review a room you have booked" });
  }

  const existing = await Review.findOne({ room: room._id, user: req.user._id });
  if (existing) {
    return res.status(409).json({ message: "You have already reviewed this room, edit your review instead" });
  }

  const review = await Review.create({
    user: req.user._id,
    room: room._id,
    rating,
    comment,
  });
  res.status(201).json(review);
};

// PUT /api/reviews/:id  - a student edits their own review
const updateReview = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review || review.user.toString() !== req.user._id.toString()) {
    return res.status(404).json({ message: "Review not found" });
  }

  const { rating, comment } = req.body;
  if (rating !== undefined) {
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be from 1 to 5 stars" });
    }
    review.rating = rating;
  }
  if (comment !== undefined) review.comment = comment;

  await review.save();
  res.json(review);
};

// DELETE /api/reviews/:id  - a student deletes their own review (an admin can delete any review)
const deleteReview = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    return res.status(404).json({ message: "Review not found" });
  }

  const isOwner = review.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "You can only delete your own review" });
  }

  await review.deleteOne();
  res.json({ message: "Review deleted" });
};

module.exports = { getRoomReviews, createReview, updateReview, deleteReview };
