export const formatPrice = (price: string | number | null | undefined): string => {
  if (price === null || price === undefined || price === "") {
    return "₹0";
  }
  const value = typeof price === "string" ? parseFloat(price) : Number(price);
  if (!Number.isFinite(value)) {
    return "₹0";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
};
