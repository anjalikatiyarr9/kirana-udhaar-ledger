const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

// A shopkeeper cannot add the same phone number twice
customerSchema.index({ user: 1, phone: 1 }, { unique: true });

module.exports = mongoose.model("Customer", customerSchema);