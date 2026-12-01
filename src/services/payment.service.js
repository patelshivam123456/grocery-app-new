import { api, apiClient } from "./api";
import { API_ENDPOINTS } from "./url.config";

const BASE64URL_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

function getCheckoutUserId(authorization) {
  const payload = authorization?.split(".")[1];
  if (!payload || !/^[A-Za-z0-9_-]+={0,2}$/.test(payload)) return null;

  let decoded = "";
  let bits = 0;
  let bitCount = 0;
  for (const character of payload.replace(/=+$/, "")) {
    bits = (bits << 6) | BASE64URL_ALPHABET.indexOf(character);
    bitCount += 6;
    if (bitCount >= 8) {
      bitCount -= 8;
      decoded += String.fromCharCode((bits >> bitCount) & 255);
    }
  }

  try {
    const { uid } = JSON.parse(decoded);
    return typeof uid === "string" && uid.trim() ? uid.trim() : null;
  } catch {
    return null;
  }
}

function setCheckoutUserId(payload, headers) {
  // Axios runs request transforms again after refreshing an expired token.
  const userPublicId = getCheckoutUserId(headers.get("Authorization"));
  if (!userPublicId) return payload;
  const order = typeof payload === "string" ? JSON.parse(payload) : payload;
  return { ...order, userPublicId };
}

export const paymentService = {
  initiate: (payload) =>
    apiClient.post(API_ENDPOINTS.order.checkout, payload, {
      transformRequest: [setCheckoutUserId, ...api.defaults.transformRequest]
    }),
  acknowledge: (payload) =>
    apiClient.post(API_ENDPOINTS.payment.acknowledge, payload)
};
