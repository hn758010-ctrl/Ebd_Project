const Room = require("../models/room");
const Booking = require("../models/booking");
const Issue = require("../models/issue");
const Review = require("../models/review");

// Turns "Whiteboard, Screen" or ["Whiteboard", "Screen"] into a clean list
const toList = (equipment) => {
  if (!equipment) return [];
  const list = Array.isArray(equipment) ? equipment : equipment.split(",");
  return list.map((item) => item.trim()).filter((item) => item !== "");
};

// GET /api/rooms?building=Building%20B&groupSize=4
const getRooms = async (req, res) => {
  const filter = {};
  if (req.query.building) {
    filter.building = req.query.building;
  }
  if (req.query.groupSize) {
    filter.capacity = { $gte: Number(req.query.groupSize) };
  }

  const rooms = await Room.find(filter).sort({ building: 1, name: 1 });
  res.json(rooms);
};

// GET /api/rooms/buildings  -> the list of buildings, for the filter
const getBuildings = async (req, res) => {
  const buildings = await Room.distinct("building");
  res.json(buildings.sort());
};

// GET /api/rooms/:id
const getRoom = async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) {
    return res.status(404).json({ message: "Room not found" });
  }
  res.json(room);
};

// POST /api/rooms  (admin)
const createRoom = async (req, res) => {
  const { name, building, floor, capacity, equipment, description } = req.body;

  if (!name || !building || floor === undefined || floor === "" || !capacity) {
    return res.status(400).json({ message: "Name, building, floor and capacity are required" });
  }

  const existing = await Room.findOne({ name: name.trim() });
  if (existing) {
    return res.status(409).json({ message: "A room with this name already exists" });
  }

  const room = await Room.create({
    name,
    building,
    floor,
    capacity,
    equipment: toList(equipment),
    description,
  });
  res.status(201).json(room);
};

// PUT /api/rooms/:id  (admin) - edit a room, or open/close it with isAvailable
const updateRoom = async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) {
    return res.status(404).json({ message: "Room not found" });
  }

  const { name, building, floor, capacity, equipment, description, isAvailable } = req.body;

  if (name !== undefined && name.trim() !== room.name) {
    const existing = await Room.findOne({ name: name.trim() });
    if (existing) {
      return res.status(409).json({ message: "A room with this name already exists" });
    }
    room.name = name;
  }
  if (building !== undefined) room.building = building;
  if (floor !== undefined) room.floor = floor;
  if (capacity !== undefined) room.capacity = capacity;
  if (equipment !== undefined) room.equipment = toList(equipment);
  if (description !== undefined) room.description = description;
  if (isAvailable !== undefined) room.isAvailable = isAvailable;

  await room.save();
  res.json(room);
};

// DELETE /api/rooms/:id  (admin) - also deletes the room's bookings, reports and reviews
const deleteRoom = async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) {
    return res.status(404).json({ message: "Room not found" });
  }

  await Booking.deleteMany({ room: room._id });
  await Issue.deleteMany({ room: room._id });
  await Review.deleteMany({ room: room._id });
  await room.deleteOne();

  res.json({ message: "Room deleted" });
};

module.exports = { getRooms, getBuildings, getRoom, createRoom, updateRoom, deleteRoom };
