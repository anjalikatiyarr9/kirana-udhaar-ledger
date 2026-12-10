const mongoose = require("mongoose");
const Customer = require("../models/Customer");
const Transaction = require("../models/Transaction");

// POST /api/customers/:customerId/transactions
exports.addTransaction = async (req, res) => {
  try {
    const { customerId } = req.params;
    const { type, amount, note, date } = req.body;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customer id" });
    }

    if (!["credit", "payment"].includes(type)) {
      return res
        .status(400)
        .json({ message: 'Type must be "credit" or "payment"' });
    }

    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      return res
        .status(400)
        .json({ message: "Amount must be a number greater than 0" });
    }

    // Make sure this customer belongs to the logged-in shopkeeper
    const customer = await Customer.findOne({
      _id: customerId,
      user: req.user._id,
    });
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const transaction = await Transaction.create({
      user: req.user._id,
      customer: customerId,
      type,
      amount: numAmount,
      note,
      date: date ? new Date(date) : Date.now(),
    });

    res.status(201).json(transaction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/customers/:customerId/transactions
exports.getTransactions = async (req, res) => {
  try {
    const { customerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customer id" });
    }

    const customer = await Customer.findOne({
      _id: customerId,
      user: req.user._id,
    });
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const transactions = await Transaction.find({
      customer: customerId,
      user: req.user._id,
    }).sort({ date: -1 });

    res.json(transactions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE /api/transactions/:id
exports.deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid transaction id" });
    }

    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    res.json({ message: "Transaction deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};