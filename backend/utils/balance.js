const Transaction = require("../models/Transaction");

// Returns balances for ALL customers of one shopkeeper
// Result looks like: { "customerId1": { totalCredit, totalPayment, balance }, ... }
exports.getBalanceMap = async (userId) => {
  const rows = await Transaction.aggregate([
    // Stage 1: only this shopkeeper's transactions
    { $match: { user: userId } },

    // Stage 2: one row per customer, adding up credits and payments
    {
      $group: {
        _id: "$customer",
        totalCredit: {
          $sum: { $cond: [{ $eq: ["$type", "credit"] }, "$amount", 0] },
        },
        totalPayment: {
          $sum: { $cond: [{ $eq: ["$type", "payment"] }, "$amount", 0] },
        },
      },
    },

    // Stage 3: calculate balance = credit - payment
    {
      $project: {
        totalCredit: 1,
        totalPayment: 1,
        balance: { $subtract: ["$totalCredit", "$totalPayment"] },
      },
    },
  ]);

  const map = {};
  rows.forEach((row) => {
    map[row._id.toString()] = {
      totalCredit: row.totalCredit,
      totalPayment: row.totalPayment,
      balance: row.balance,
    };
  });
  return map;
};

// Returns the balance of ONE customer
exports.getCustomerBalance = async (userId, customerId) => {
  const rows = await Transaction.aggregate([
    { $match: { user: userId, customer: customerId } },
    {
      $group: {
        _id: null,
        totalCredit: {
          $sum: { $cond: [{ $eq: ["$type", "credit"] }, "$amount", 0] },
        },
        totalPayment: {
          $sum: { $cond: [{ $eq: ["$type", "payment"] }, "$amount", 0] },
        },
      },
    },
  ]);

  const totalCredit = rows[0]?.totalCredit || 0;
  const totalPayment = rows[0]?.totalPayment || 0;
  return { totalCredit, totalPayment, balance: totalCredit - totalPayment };
};