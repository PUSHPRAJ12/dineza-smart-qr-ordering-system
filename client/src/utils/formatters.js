export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);

export const calculateItemUnitPrice = (item, selectedSize, selectedAddons = []) => {
  const base = Number(item?.price || 0);
  const sizeExtra = Number(selectedSize?.priceDelta || 0);
  const addonsTotal = selectedAddons.reduce((sum, addon) => sum + Number(addon.price || 0), 0);
  return base + sizeExtra + addonsTotal;
};
