import { apiClient } from "./api";
import { API_ENDPOINTS } from "./url.config";

export async function fetchCustomerCoupons(owner, signal) {
  const response = await apiClient.post(API_ENDPOINTS.order.customerCoupons, undefined, { signal });
  if (response?.success !== true || !Array.isArray(response.data)) return [];
  return response.data.filter((coupon) => coupon?.code).map((coupon) => ({
    id: coupon.code,
    code: coupon.code,
    title: coupon.title || coupon.code,
    min: coupon.minOrderAmount ?? 0,
    max: coupon.maxOrderAmount,
    discount: coupon.discountValue,
    discountType: coupon.discountType,
    maxDiscount: coupon.maxDiscount,
    startAt: coupon.startAt,
    expiresAt: coupon.expiresAt,
    owner
  }));
}
