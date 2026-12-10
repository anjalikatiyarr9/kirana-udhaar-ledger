const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  addCustomer,
  getCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
} = require("../controllers/customerController");
const {
  addTransaction,
  getTransactions,
} = require("../controllers/transactionController");

// Every route below this line needs a valid token
router.use(protect);

router.route("/").post(addCustomer).get(getCustomers);

router
  .route("/:id")
  .get(getCustomer)
  .put(updateCustomer)
  .delete(deleteCustomer);

// Transactions of one customer
router
  .route("/:customerId/transactions")
  .post(addTransaction)
  .get(getTransactions);

module.exports = router;