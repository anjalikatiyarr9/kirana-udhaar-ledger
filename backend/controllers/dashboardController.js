const Transaction = require("../models/Transaction");

// GET /api/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    // Start of the current month, e.g. 1 Dec 2026 00:00
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Reusable first stages: balance of every customer
    const balancePerCustomer = [
      { $match: { user: userId } },
      {
        $group: {
          _id: "$customer",
          balance: {
            $sum: {
              $cond: [
                { $eq: ["$type", "credit"] },
                "$amount",
                { $multiply: ["$amount", -1] },
              ],
            },
          },
        },
      },
      // Only customers who still owe money
      { $match: { balance: { $gt: 0 } } },
    ];

    // Run all three queries at the same time
    const [pendingResult, topDebtors, monthResult] = await Promise.all([
      // 1. Total pending
      Transaction.aggregate([
        ...balancePerCustomer,
        { $group: { _id: null, total: { $sum: "$balance" }, count: { $sum: 1 } } },
      ]),

      // 2. Top 5 customers who owe the most
      Transaction.aggregate([
        ...balancePerCustomer,
        { $sort: { balance: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "customers",
            localField: "_id",
            foreignField: "_id",
            as: "customer",
          },
        },
        { $unwind: "$customer" },
        {
          $project: {
            _id: 0,
            customerId: "$_id",
            name: "$customer.name",
            phone: "$customer.phone",
            balance: 1,
          },
        },
      ]),

      // 3. This month's collections (payments received)
      Transaction.aggregate([
        {
          $match: {
            user: userId,
            type: "payment",
            date: { $gte: startOfMonth },
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);

    res.json({
      totalPending: pendingResult[0]?.total || 0,
      customersWithDues: pendingResult[0]?.count || 0,
      topDebtors,
      monthCollections: monthResult[0]?.total || 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};