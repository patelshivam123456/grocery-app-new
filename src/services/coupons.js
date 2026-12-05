export function isPercentageCoupon(coupon) {
  return String(coupon.discountType ?? "").trim().toUpperCase() === "PERCENTAGE";
}

export function couponSavingsLabel(coupon) {
  return isPercentageCoupon(coupon) ? `${coupon.discount}%` : `₹${coupon.discount}`;
}

export function couponOrderLabel(coupon) {
  return `₹${coupon.min}+`;
}

export function couponIsCurrent(coupon, now = Date.now()) {
  return (!coupon.startAt || Date.parse(coupon.startAt) <= now)
    && (!coupon.expiresAt || now < Date.parse(coupon.expiresAt));
}

export function couponDiscount(coupon, subtotal, now = Date.now()) {
  if (!coupon || !subtotal || subtotal < coupon.min || !couponIsCurrent(coupon, now)) return 0;
  const discount = isPercentageCoupon(coupon)
    ? subtotal * coupon.discount / 100
    : Math.min(coupon.discount, coupon.maxDiscount ?? Infinity);
  return Math.round(Math.min(discount, subtotal) * 100) / 100;
}

export function couponApplicationFeedback(coupon, subtotal) {
  const savings = couponDiscount(coupon, subtotal);
  if (savings > 0) return { type: "success", coupon, savings };
  if (!couponIsCurrent(coupon)) return { type: "inactive", coupon };
  if (subtotal < coupon.min) return { type: "unavailable", coupon, remaining: Math.round((coupon.min - subtotal) * 100) / 100 };
  return { type: "inactive", coupon };
}
