import { receiptLogo } from "./orderReceiptLogo.js";
import { orderBill } from "./orderDetails.js";
import { supportOrderReference, SUPPORT_EMAIL, SUPPORT_PHONE } from "./support.js";

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);

function amount(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) return "—";
  return Number(value).toFixed(2);
}

function receiptLine(line) {
  const quantity = Number(line.qty) || 1;
  const rate = line.unit?.price ?? line.product?.price;
  return {
    hsn: line.hsnCode ?? line.hsn ?? line.product?.hsn ?? line.product?.hsnCode,
    description: line.product?.name || "Item",
    brand: line.product?.brand,
    variant: line.unit?.label || line.product?.quantity || "",
    quantity,
    mrp: line.unit?.mrp ?? line.product?.mrp,
    rate,
    total: line.lineTotal ?? (rate != null ? Number(rate) * quantity : null)
  };
}

export function receiptFilename(order) {
  const reference = String(supportOrderReference(order) || "").replace(/[^a-zA-Z0-9_-]/g, "-");
  return reference ? `Just-Harvst-Bill-${reference}.pdf` : "Just-Harvst-Bill.pdf";
}

export function fullPageReceiptHtml(html) {
  return html.replace("<body>", '<body class="full-page">');
}

export function orderReceiptHtml(order, accountName = "") {
  const bill = orderBill(order);
  const number = escapeHtml(supportOrderReference(order));
  const lines = (order.lines || []).map(receiptLine);
  const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);
  const savings = lines.length && lines.every(({ mrp, total }) => mrp > 0 && total != null && Number.isFinite(Number(total)))
    ? lines.reduce((sum, line) => sum + Math.max(0, line.mrp * line.quantity - Number(line.total)), 0)
    : 0;
  const orderDate = new Date(order.createdAt);
  const hasDate = Number.isFinite(orderDate.getTime());
  const timeZone = "Asia/Kolkata";
  const date = hasDate ? orderDate.toLocaleDateString("en-IN", { timeZone, day: "2-digit", month: "2-digit", year: "numeric" }) : "";
  const time = hasDate ? orderDate.toLocaleTimeString("en-IN", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false }) : "";
  const wallet = Number(order.walletAmount) || 0;
  const method = order.paymentMethod === "COD" ? "Cash on delivery" : order.paymentMethod;
  const address = order.address;
  const deliveryAddress = [address?.line1, address?.line2, address?.city, address?.state, address?.pincode].filter(Boolean).join(", ");
  const customer = order.customerName || address?.fullName || accountName;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vrindavan Agro Fresh bill ${number}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #e8ede8; color: #181a18; font: 11px/1.42 "Courier New", monospace; }
  main { width: 100%; max-width: 80mm; margin: 12px auto; padding: 20px 12px 16px; background: #fff; }
  header, .thanks { text-align: center; }
  header { padding-bottom: 10px; overflow-wrap: anywhere; }
  .merchant { display: flex; align-items: flex-start; gap: 8px; text-align: left; }
  .merchant-logo { flex: 0 0 64px; width: 64px; height: auto; }
  .merchant-details { flex: 1; min-width: 0; }
  h1, p { margin: 0; }
  .merchant h1 { font-size: 15px; line-height: 1.15; margin: 4px 0 5px; white-space: nowrap; }
  .receipt-label { font-weight: bold; letter-spacing: 1px; }
  .contact { font-size: 10px; }
  .merchant-gstin { font-weight: 600; }
  .meta { display: table; table-layout: fixed; width: 100%; border-top: 1px solid; padding: 8px 0; }
  .meta > div { display: table-cell; overflow-wrap: anywhere; vertical-align: top; }
  .meta > div + div { width: 44%; padding-left: 8px; }
  .row { display: flex; justify-content: space-between; gap: 8px; }
  .meta .row span:last-child { text-align: right; }
  table { border-collapse: collapse; table-layout: fixed; width: 100%; font-size: 9px; }
  th, td { padding: 5px 2px; text-align: right; vertical-align: top; overflow-wrap: anywhere; }
  th:nth-child(-n+3), td:nth-child(-n+3) { text-align: left; }
  thead { border-top: 1px solid; border-bottom: 1px solid; }
  tbody tr { break-inside: avoid; }
  tbody tr + tr { border-top: 1px dotted #aaa; }
  .description { font-weight: bold; }
  .variant { font-weight: normal; }
  .brand { font-weight: normal; }
  .quantities { font-weight: bold; padding: 6px 0; border-top: 1px solid; border-bottom: 1px solid; }
  .gst { padding: 6px 0; border-bottom: 1px solid; break-inside: avoid; }
  .gst table thead { border-top: 0; border-bottom-style: dotted; }
  .gst th:nth-child(n), .gst td:nth-child(n) { text-align: center; }
  .summary { padding: 8px 0; }
  .total { align-items: baseline; border-top: 1px solid; padding-top: 6px; margin-top: 6px; font-size: 12px; }
  .total strong { font-size: 23px; line-height: 1.15; }
  .payment { margin-top: 7px; }
  .savings { border: 1px solid; padding: 8px 4px; margin: 10px 0; text-align: center; font-weight: bold; }
  .savings strong { display: block; font-size: 16px; }
  .thanks { border-top: 1px dashed; padding-top: 9px; font-weight: bold; overflow-wrap: anywhere; }
  .summary, .savings, .thanks { break-inside: avoid; }
  @page { margin: 9mm; }
  @media screen {
    .full-page main { max-width: none; min-height: 100vh; margin: 0; padding: 24px clamp(12px, 4vw, 36px); font-size: 13px; }
    .full-page table, .full-page .contact { font-size: 11px; }
  }
  @media screen and (min-width: 420px) {
    .full-page .merchant h1 { font-size: 22px; }
  }
  @media print {
    body { background: white; }
    main { margin: 0 auto; }
  }
</style>
</head>
<body>
<main aria-label="Vrindavan Agro Fresh order bill">
  <header>
    <p class="receipt-label">ORDER BILL</p>
    <div class="merchant">
      <img class="merchant-logo" src="${receiptLogo}" alt="Just Harvst">
      <div class="merchant-details">
        <h1>Vrindavan Agro Fresh</h1>
        <p class="contact merchant-gstin">GSTIN: 06NCSPK9342E1ZZ</p>
        <p class="contact">Shop No- 3, Blue Berry Shopping Arcade, Near Tulip Chowk, Sector 69, Gurugram</p>
        <p class="contact">${escapeHtml(SUPPORT_EMAIL)}${SUPPORT_PHONE ? ` · ${escapeHtml(SUPPORT_PHONE)}` : ""}</p>
      </div>
    </div>
  </header>
  <section class="meta">
    <div>
      <p>Name: <strong>${escapeHtml(customer || "Unavailable")}</strong></p>
      ${order.userMobile ? `<p>${escapeHtml(order.userMobile)}</p>` : ""}
      ${deliveryAddress ? `<p>${escapeHtml(deliveryAddress)}</p>` : ""}
    </div>
    <div>
      <p class="row"><span>Bill no.</span><strong>${number || "—"}</strong></p>
      ${date ? `<p class="row"><span>Date</span><span>${escapeHtml(date)}</span></p>` : ""}
      ${time ? `<p class="row"><span>Time</span><span>${escapeHtml(time)}</span></p>` : ""}
    </div>
  </section>
  <table aria-label="Bill items, amounts in Indian rupees">
    <colgroup><col style="width:7%"><col style="width:14%"><col style="width:24%"><col style="width:7%"><col style="width:16%"><col style="width:15%"><col style="width:17%"></colgroup>
    <thead><tr><th scope="col">No.</th><th scope="col">HSN Code</th><th scope="col">Description</th><th scope="col">Qty</th><th scope="col">MRP</th><th scope="col">Rate</th><th scope="col">Amt</th></tr></thead>
    <tbody>${lines.length ? lines.map((line, index) => `<tr>
      <td>${index + 1}</td><td>${escapeHtml(line.hsn || "—")}</td><td class="description">${escapeHtml(line.description)}${line.brand ? ` <span class="brand">· ${escapeHtml(line.brand)}</span>` : ""}${line.variant ? `<br><span class="variant">${escapeHtml(line.variant)}</span>` : ""}</td>
      <td>${line.quantity}</td><td>${amount(line.mrp)}</td><td>${amount(line.rate)}</td><td>${amount(line.total)}</td>
    </tr>`).join("") : '<tr><td colspan="7">Item details unavailable</td></tr>'}</tbody>
  </table>
  <p class="quantities">Total qty: ${totalQuantity}</p>
  <section class="gst" aria-label="GST breakdown">
    <table>
      <thead><tr><th scope="col">GST</th><th scope="col">Taxable</th><th scope="col">IGST</th><th scope="col">CGST</th><th scope="col">SGST</th><th scope="col">Cess</th></tr></thead>
      <tbody><tr><td colspan="6">Tax breakdown unavailable</td></tr></tbody>
    </table>
  </section>
  <section class="summary">
    ${bill.subtotal != null ? `<p class="row"><span>Items total</span><span>${amount(bill.subtotal)}</span></p>` : ""}
    ${bill.adjustment ? `<p class="row"><span>${bill.adjustment < 0 ? "Discounts &amp; adjustments" : "Fees &amp; adjustments"}</span><span>${amount(bill.adjustment)}</span></p>` : ""}
    <p class="row total"><span>ORDER TOTAL</span><strong>₹${amount(bill.total)}</strong></p>
    ${method || wallet > 0 ? `<div class="payment">
      ${method ? `<p class="row"><span>Payment</span><span>${escapeHtml(method)}</span></p>` : ""}
      ${wallet > 0 ? `<p class="row"><span>Wallet contribution</span><span>${amount(wallet)}</span></p>` : ""}
    </div>` : ""}
  </section>
  ${savings > 0 ? `<aside class="savings"><strong>YOU SAVED ₹${amount(savings)}</strong>ON MRP</aside>` : ""}
  <footer class="thanks">Thank you for shopping with Vrindavan Agro Fresh!</footer>
</main>
</body>
</html>`;
}
