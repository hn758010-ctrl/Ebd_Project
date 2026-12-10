const jwt = require("jsonwebtoken");
const User = require("../models/user");

// Checks the JWT sent in the header "Authorization: Bearer <token>"
// and puts the logged-in user in req.user
const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Please log in first" });
  }

  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token, please log in again" });
  }
};

// Use after protect: only lets admins through
const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Only admins can do this" });
  }
  next();
};

module.exports = { protect, adminOnly };
