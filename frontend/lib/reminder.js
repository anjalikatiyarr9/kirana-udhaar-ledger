export function buildReminderLink({ shopName, upiId, name, phone, amount }) {
  // Keep only digits, and add India's code (91) if the number has 10 digits
  const digits = phone.replace(/\D/g, "");
  const fullPhone = digits.length === 10 ? "91" + digits : digits;

  let message = `Hello ${name}, this is a gentle reminder from ${shopName}. Your pending balance is ₹${amount}.`;

  if (upiId) {
    const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(shopName)}&am=${amount}&cu=INR`;
    message += ` You can pay using UPI ID ${upiId} or this link: ${upiLink}`;
  }

  message += " Thank you!";

  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(message)}`;
}