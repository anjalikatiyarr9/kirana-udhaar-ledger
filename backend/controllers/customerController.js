const mongoose = require("mongoose");
const Customer = require("../models/Customer");
const Transaction = require("../models/Transaction");
const { getBalanceMap, getCustomerBalance } = require("../utils/balance");

// POST /api/customers
exports.addCustomer = async (req, res) => {
  try {
    const { name, phone } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: "Name and phone are required" });
    }

    const customer = await Customer.create({
      user: req.user._id,
      name,
      phone,
    });

    res.status(201).json(customer);
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "A customer with this phone already exists" });
    }
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/customers
// GET /api/customers
exports.getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find({ user: req.user._id })
      .sort({ name: 1 })
      .lean();

    const balanceMap = await getBalanceMap(req.user._id);

    const result = customers.map((c) => {
      const b = balanceMap[c._id.toString()];
      return {
        ...c,
        totalCredit: b ? b.totalCredit : 0,
        totalPayment: b ? b.totalPayment : 0,
        balance: b ? b.balance : 0,
      };
    });

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/customers/:id
// GET /api/customers/:id
exports.getCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid customer id" });
    }

    const customer = await Customer.findOne({
      _id: id,
      user: req.user._id,
    }).lean();
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const totals = await getCustomerBalance(
      req.user._id,
      new mongoose.Types.ObjectId(id)
    );

    res.json({ ...customer, ...totals });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// PUT /api/customers/:id
exports.updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid customer id" });
    }

    const customer = await Customer.findOne({ _id: id, user: req.user._id });
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    if (name) customer.name = name;
    if (phone) customer.phone = phone;
    await customer.save();

    res.json(customer);
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "A customer with this phone already exists" });
    }
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE /api/customers/:id
exports.deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid customer id" });
    }

    const customer = await Customer.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    // Also delete this customer's transactions so no orphan records remain
    await Transaction.deleteMany({ customer: id, user: req.user._id });

    res.json({ message: "Customer deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};