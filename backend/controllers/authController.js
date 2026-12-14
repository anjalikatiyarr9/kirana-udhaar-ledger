const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

// Creates a token that contains the user's id
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// POST /api/auth/signup
exports.signup = async (req, res) => {
  try {
    const { shopName, email, password, upiId } = req.body;

    if (!shopName || !email || !password) {
      return res.status(400)
        .json({ message: "Shop name, email and password are required" });
    }

    if (password.length < 6) {
      return res.status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      shopName,
      email,
      password: hashedPassword,
      upiId,
    });

    res.status(201).json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        shopName: user.shopName,
        email: user.email,
        upiId: user.upiId,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        shopName: user.shopName,
        email: user.email,
        upiId: user.upiId,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/auth/me  (protected)
exports.getMe = async (req, res) => {
  res.json({ user: req.user });
};

// PUT /api/auth/profile  (protected)
exports.updateProfile = async (req, res) => {
  try {
    const { shopName, upiId } = req.body;

    if (!shopName || !shopName.trim()) {
      return res.status(400).json({ message: "Shop name is required" });
    }

    const user = await User.findById(req.user._id);
    user.shopName = shopName.trim();
    user.upiId = (upiId || "").trim();
    await user.save();

    res.json({
      user: {
        id: user._id,
        shopName: user.shopName,
        email: user.email,
        upiId: user.upiId,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};