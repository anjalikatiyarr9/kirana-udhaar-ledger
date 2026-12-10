export function formatMoney(amount) {
  return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}