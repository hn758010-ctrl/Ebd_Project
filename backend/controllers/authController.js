const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

// Makes a login token that holds the user's id, valid for 7 days
const createToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// What we send back about a user (never the password)
const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// POST /api/auth/register
const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return res.status(409).json({ message: "This email is already registered" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  // The email written in ADMIN_EMAIL in .env becomes an admin, everyone else a student
  const isAdmin =
    process.env.ADMIN_EMAIL &&
    email.toLowerCase().trim() === process.env.ADMIN_EMAIL.toLowerCase().trim();

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: isAdmin ? "admin" : "student",
  });

  res.status(201).json({ token: createToken(user), user: publicUser(user) });
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) {
    return res.status(401).json({ message: "Wrong email or password" });
  }

  const passwordMatches = await bcrypt.compare(password, user.password);
  if (!passwordMatches) {
    return res.status(401).json({ message: "Wrong email or password" });
  }

  res.status(200).json({ token: createToken(user), user: publicUser(user) });
};

// GET /api/auth/me  (needs a token)
const getMe = async (req, res) => {
  res.json({ user: publicUser(req.user) });
};

module.exports = { register, login, getMe };
