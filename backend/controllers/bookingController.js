const Booking = require("../models/booking");
const Room = require("../models/room");

const MAX_MINUTES = 3 * 60; // a booking can last at most 3 hours

// "14:30" -> 870 (minutes since midnight)
const toMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

// true if the booking's start is already in the past
const hasStarted = (date, startTime) => {
  return new Date(`${date}T${startTime}`) <= new Date();
};

// Checks every booking rule. Returns an error message, or null if the booking is fine.
// ignoreId is the booking being rescheduled, so it does not clash with itself.
const checkBooking = async ({ room, userId, date, startTime, endTime, attendees, ignoreId }) => {
  if (!date || !startTime || !endTime || !attendees) {
    return "Date, start time, end time and number of people are required";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(startTime) || !/^\d{2}:\d{2}$/.test(endTime)) {
    return "Date must be YYYY-MM-DD and times must be HH:MM";
  }
  if (toMinutes(endTime) <= toMinutes(startTime)) {
    return "The end time must be after the start time";
  }
  if (toMinutes(endTime) - toMinutes(startTime) > MAX_MINUTES) {
    return "A booking can last at most 3 hours";
  }
  if (hasStarted(date, startTime)) {
    return "You cannot book a time in the past";
  }
  if (!room.isAvailable) {
    return "This room is closed for booking";
  }
  if (Number(attendees) < 1) {
    return "At least 1 person is needed";
  }
  if (Number(attendees) > room.capacity) {
    return `This room fits at most ${room.capacity} people`;
  }

  // Two time slots overlap when one starts before the other ends, and ends after the other starts
  const overlap = {
    date,
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  };
  if (ignoreId) {
    overlap._id = { $ne: ignoreId };
  }

  const roomClash = await Booking.findOne({ ...overlap, room: room._id });
  if (roomClash) {
    return `The room is already booked from ${roomClash.startTime} to ${roomClash.endTime}`;
  }

  const userClash = await Booking.findOne({ ...overlap, user: userId });
  if (userClash) {
    return `You already have a booking from ${userClash.startTime} to ${userClash.endTime} that day`;
  }

  return null;
};

// GET /api/bookings/room/:roomId?date=2026-12-15  -> the times already taken that day
const getTakenTimes = async (req, res) => {
  if (!req.query.date) {
    return res.status(400).json({ message: "Choose a date" });
  }
  const bookings = await Booking.find({ room: req.params.roomId, date: req.query.date })
    .select("startTime endTime")
    .sort({ startTime: 1 });
  res.json(bookings);
};

// POST /api/bookings  - book a room
const createBooking = async (req, res) => {
  const { roomId, date, startTime, endTime, attendees, purpose } = req.body;

  const room = await Room.findById(roomId);
  if (!room) {
    return res.status(404).json({ message: "Room not found" });
  }

  const error = await checkBooking({
    room,
    userId: req.user._id,
    date,
    startTime,
    endTime,
    attendees,
  });
  if (error) {
    return res.status(400).json({ message: error });
  }

  const booking = await Booking.create({
    user: req.user._id,
    room: room._id,
    date,
    startTime,
    endTime,
    attendees,
    purpose,
  });
  res.status(201).json(booking);
};

// GET /api/bookings/mine  - the logged-in student's bookings
const getMyBookings = async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate("room", "name building floor capacity")
    .sort({ date: 1, startTime: 1 });
  res.json(bookings);
};

// PUT /api/bookings/:id  - reschedule a booking (new date, times or number of people)
const updateBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking || booking.user.toString() !== req.user._id.toString()) {
    return res.status(404).json({ message: "Booking not found" });
  }
  if (hasStarted(booking.date, booking.startTime)) {
    return res.status(400).json({ message: "This booking has already started and cannot be changed" });
  }

  const room = await Room.findById(booking.room);
  if (!room) {
    return res.status(404).json({ message: "Room not found" });
  }

  const date = req.body.date || booking.date;
  const startTime = req.body.startTime || booking.startTime;
  const endTime = req.body.endTime || booking.endTime;
  const attendees = req.body.attendees || booking.attendees;

  const error = await checkBooking({
    room,
    userId: req.user._id,
    date,
    startTime,
    endTime,
    attendees,
    ignoreId: booking._id,
  });
  if (error) {
    return res.status(400).json({ message: error });
  }

  booking.date = date;
  booking.startTime = startTime;
  booking.endTime = endTime;
  booking.attendees = attendees;
  if (req.body.purpose !== undefined) booking.purpose = req.body.purpose;
  await booking.save();

  res.json(booking);
};

// DELETE /api/bookings/:id  - cancel a booking
const deleteBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking || booking.user.toString() !== req.user._id.toString()) {
    return res.status(404).json({ message: "Booking not found" });
  }
  if (hasStarted(booking.date, booking.startTime)) {
    return res.status(400).json({ message: "This booking has already started and cannot be cancelled" });
  }

  await booking.deleteOne();
  res.json({ message: "Booking cancelled" });
};

module.exports = { getTakenTimes, createBooking, getMyBookings, updateBooking, deleteBooking };
