export function couponSavingsLabel(coupon) {
  return coupon.discountType === "PERCENTAGE" ? `${coupon.discount}%` : `₹${coupon.discount}`;
}

export function couponOrderLabel(coupon) {
  return coupon.max == null ? `₹${coupon.min}+` : `₹${coupon.min}–₹${coupon.max}`;
}

export function couponIsCurrent(coupon, now = Date.now()) {
  return (!coupon.startAt || Date.parse(coupon.startAt) <= now)
    && (!coupon.expiresAt || now < Date.parse(coupon.expiresAt));
}

export function couponDiscount(coupon, subtotal, now = Date.now()) {
  if (!coupon || !subtotal || subtotal < coupon.min || (coupon.max != null && subtotal > coupon.max)
    || !couponIsCurrent(coupon, now)) return 0;
  const discount = coupon.discountType === "PERCENTAGE" ? subtotal * coupon.discount / 100 : coupon.discount;
  return Math.round(Math.min(discount, coupon.maxDiscount ?? Infinity, subtotal) * 100) / 100;
}

export function couponApplicationFeedback(coupon, subtotal) {
  const savings = couponDiscount(coupon, subtotal);
  if (savings > 0) return { type: "success", coupon, savings };
  if (!couponIsCurrent(coupon)) return { type: "inactive", coupon };
  if (coupon.max != null && subtotal > coupon.max) return { type: "overMaximum", coupon };
  if (subtotal < coupon.min) return { type: "unavailable", coupon, remaining: Math.round((coupon.min - subtotal) * 100) / 100 };
  return { type: "inactive", coupon };
}
