const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { deleteTransaction } = require("../controllers/transactionController");

router.delete("/:id", protect, deleteTransaction);

module.exports = router;