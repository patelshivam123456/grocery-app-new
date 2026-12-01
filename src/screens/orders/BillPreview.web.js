import React from "react";
import { fullPageReceiptHtml } from "../../services/orderReceipt";

export default function BillPreview({ html, filename, previewRef }) {
  const frame = React.useRef(null);

  React.useImperativeHandle(previewRef, () => ({
    print() {
      const receiptWindow = frame.current?.contentWindow;
      if (!frame.current?.contentDocument?.querySelector("main") || !receiptWindow) throw new Error("Bill preview is loading.");
      receiptWindow.focus();
      receiptWindow.print();
    },
    async download() {
      const receipt = frame.current?.contentDocument?.querySelector("main");
      if (!receipt) throw new Error("Bill preview is loading.");
      const [{ default: html2canvas }, { PDFDocument }] = await Promise.all([
        import("html2canvas"),
        import("pdf-lib/dist/pdf-lib.min.js")
      ]);
      const canvas = await html2canvas(receipt, {
        scale: Math.min(2, 16000 / receipt.scrollHeight),
        backgroundColor: "#ffffff",
        logging: false,
        onclone: (document) => document.body.classList.remove("full-page")
      });
      const pdf = await PDFDocument.create();
      const image = await pdf.embedPng(canvas.toDataURL("image/png"));
      const scale = Math.min(80 * 72 / 25.4 / image.width, 14400 / image.height);
      const { width, height } = image.scale(scale);
      pdf.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height });
      const blob = new Blob([await pdf.save()], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return filename;
    }
  }), [filename]);

  return (
    <iframe
      ref={frame}
      title="Bill receipt"
      srcDoc={fullPageReceiptHtml(html)}
      sandbox="allow-same-origin allow-modals"
      style={{ display: "block", width: "100%", flex: 1, minHeight: 0, border: 0, background: "#e8ede8" }}
    />
  );
}
