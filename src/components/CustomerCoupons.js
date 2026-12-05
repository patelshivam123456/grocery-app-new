import React from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { fetchCustomerCoupons } from "../services/coupon.service";
import { couponApplicationFeedback, couponDiscount, couponIsCurrent } from "../services/coupons";

import { selectActiveCoupon, selectCartTotals } from "../store/selectors";
import { applyCoupon } from "../store/slices/cartSlice";

const EMPTY_COUPONS = [];
const CustomerCouponsContext = React.createContext(EMPTY_COUPONS);

export function useCustomerCoupons() {
  return React.useContext(CustomerCouponsContext);
}

export function useCouponActions() {
  const store = useStore();
  const selected = useSelector(selectActiveCoupon);
  const { subtotal } = useSelector(selectCartTotals);
  const activeCoupon = couponDiscount(selected, subtotal) > 0 ? selected : null;
  const [couponFeedback, setCouponFeedback] = React.useState(null);

  const couponDisabled = (coupon) => activeCoupon
    ? activeCoupon.id !== coupon.id
    : couponDiscount(coupon, subtotal) <= 0;

  const chooseCoupon = (coupon) => {
    const state = store.getState();
    const selected = selectActiveCoupon(state);
    const { subtotal } = selectCartTotals(state);
    if (couponDiscount(selected, subtotal) > 0) {
      if (selected.id === coupon.id) {
        store.dispatch(applyCoupon(null));
        setCouponFeedback(null);
      }
      return;
    }

    const feedback = couponApplicationFeedback(coupon, subtotal);
    if (feedback.type === "success") store.dispatch(applyCoupon(coupon));
    setCouponFeedback(feedback);
  };

  return { activeCoupon, couponDisabled, chooseCoupon, couponFeedback, setCouponFeedback };
}

export default function CustomerCoupons({ children }) {
  const dispatch = useDispatch();
  const applied = useSelector(selectActiveCoupon);
  const owner = useSelector((state) => state.auth.isLoggedIn && state.auth.accessToken ? state.auth.mobile : null);
  const [result, setResult] = React.useState(null);
  const [now, setNow] = React.useState(Date.now);

  React.useEffect(() => {
    setResult(null);
    if (!owner) return;

    const controller = new AbortController();
    fetchCustomerCoupons(owner, controller.signal).then((coupons) => {
      if (!controller.signal.aborted) {
        setNow(Date.now());
        setResult({ owner, coupons });
      }
    }).catch(() => {});
    return () => controller.abort();
  }, [owner]);

  const coupons = owner && result?.owner === owner ? result.coupons : EMPTY_COUPONS;
  React.useEffect(() => {
    const nextChange = Math.min(...coupons.flatMap((coupon) => [Date.parse(coupon.startAt), Date.parse(coupon.expiresAt)])
      .filter((time) => time > now));
    if (nextChange === Infinity) return;
    const timer = setTimeout(() => setNow(Date.now()), Math.min(Math.max(nextChange - Date.now(), 0), 2147483647));
    return () => clearTimeout(timer);
  }, [coupons, now]);

  const currentCoupons = React.useMemo(() => coupons.filter((coupon) => couponIsCurrent(coupon, now)), [coupons, now]);
  React.useEffect(() => {
    if (!applied || result?.owner !== owner) return;
    const latest = currentCoupons.find((coupon) => coupon.code === applied.code);
    if (latest !== applied) dispatch(applyCoupon(latest || null));
  }, [applied, currentCoupons, dispatch, owner, result]);

  return <CustomerCouponsContext.Provider value={currentCoupons}>{children}</CustomerCouponsContext.Provider>;
}
