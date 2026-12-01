import React from "react";
import { WebView } from "react-native-webview";
import * as Print from "expo-print";
import { Directory, File } from "expo-file-system";
import { fullPageReceiptHtml } from "../../services/orderReceipt";

export default function BillPreview({ html, filename, previewRef }) {
  const source = React.useMemo(() => ({ html: fullPageReceiptHtml(html) }), [html]);

  React.useImperativeHandle(previewRef, () => ({
    async print() {
      try {
        await Print.printAsync({ html });
      } catch (error) {
        if (error.code !== "ERR_PRINT_INCOMPLETE" && error.message !== "Printing did not complete") throw error;
      }
    },
    async download() {
      let folder;
      try {
        folder = await Directory.pickDirectoryAsync();
      } catch (error) {
        if (["ERR_PICKER_CANCELLED", "ERR_FILE_PICKING_CANCELLED"].includes(error.code)) return null;
        throw error;
      }

      const { uri } = await Print.printToFileAsync({ html });
      const generated = new File(uri);
      try {
        const names = new Set(folder.list().map((entry) => entry.name));
        let name = filename;
        for (let copy = 2; names.has(name); copy++) {
          name = `${filename.slice(0, -4)} (${copy}).pdf`;
        }
        const bytes = await generated.bytes();
        const destination = folder.createFile(name, "application/pdf");
        try {
          await destination.write(bytes);
        } catch (error) {
          destination.delete();
          throw error;
        }
        return destination.name;
      } finally {
        generated.delete();
      }
    }
  }), [filename, html]);

  return (
    <WebView
      accessibilityLabel="Bill receipt"
      source={source}
      style={{ flex: 1, backgroundColor: "#e8ede8" }}
      originWhitelist={["*"]}
      onShouldStartLoadWithRequest={({ url }) => url === "about:blank"}
      javaScriptEnabled={false}
    />
  );
}
