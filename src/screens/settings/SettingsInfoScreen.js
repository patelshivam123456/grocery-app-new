import React from "react";
import { Feather } from "@expo/vector-icons";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../theme/colors";
import { type } from "../../theme/typography";

const pageCopy = {
  PrivacyPolicy: {
    title: "Privacy Policy",
    rows: [
      ["1. Introduction", "This Privacy Policy explains how Justharvst, 'we' collects, uses, discloses, and safeguards your information when you visit our website Justharvst.com."],
      ["2. Information We Collect", "We may collect the following types of personal information:\n• Name\n• Email address\n• Phone number\n• Delivery address\n• Payment details (handled securely through third-party providers)\n• Purchase history\n• Browser and device information"],
      ["3. How We Use Your Information", "We use your personal information for the following purposes:\n• To process and deliver your orders\n• To communicate with you regarding your orders or inquiries\n• To improve our website and customer experience\n• To send promotional emails (if you have opted in)\n• To comply with legal obligations"],
      ["4. Sharing Your Information", "We do not sell or rent your personal data. We may share your information with:\n• Delivery partners\n• Payment gateway providers\n• Service providers who assist with operations\n• Government or legal authorities when required"],
      ["5. Data Security", "We implement appropriate security measures to protect your personal information. However, no electronic transmission or storage method is 100% secure."],
      ["6. Cookies", "Our website uses cookies to enhance your browsing experience. You can choose to disable cookies through your browser settings, but this may affect certain functionalities of the website."],
      ["7. Your Rights", "You have the right to access, update, or request deletion of your personal information. To exercise these rights, contact us at [your email address]."],
      ["8. Third-Party Links", "Our website may contain links to third-party sites. We are not responsible for the privacy practices or content of those sites."],
      ["9. Children's Privacy", "Our website is not intended for children under the age of 13. We do not knowingly collect personal information from children."],
      ["10. Changes to This Policy", "We may update this Privacy Policy from time to time. Any changes will be posted on this page with the updated effective date."],
      ["11. Contact Us", "If you have any questions about this Privacy Policy, please contact us at:\nEmail: justharvst@gmail.com\nPhone: 9311234083\nAddress: shop no 3, Darbaripur road, opposite tulip mandir, tulip chowk, sector 69, 122103"]
    ]
  },
  TermsConditions: {
    title: "Terms & Conditions",
    rows: [
      ["1. Acceptance of Terms", "By using our Site, you confirm that you are at least 18 years old or are using the Site under the supervision of a parent or legal guardian. If you do not agree to these terms, please do not use the Site."],
      ["2. Changes to Terms", "We reserve the right to modify these Terms at any time. Updated terms will be posted on this page with a revised 'Effective Date.' Your continued use of the Site after any changes constitutes your acceptance of the updated Terms."],
      ["3. Account Registration", "To make purchases, you may be required to create an account. You agree to provide accurate and current information and to keep your account credentials confidential. You are responsible for all activity under your account."],
      ["4. Ordering and Payments", "All prices are listed in [INR-Indian Rupees] and include applicable taxes unless otherwise stated.\nWe accept payments through secure payment gateways. You agree to pay the full amount for your order at the time of purchase.\nWe reserve the right to cancel any order due to stock unavailability, payment issues, or suspected fraud."],
      ["5. Delivery and Returns", "Deliveries will be made to the address provided during checkout.\nDelivery times are estimates and may vary.\nPerishable items are not eligible for return. For other items, please refer to our [Return Policy]."],
      ["6. User Conduct", "You agree not to:\n• Use the Site for unlawful purposes;\n• Upload or transmit any harmful content or software;\n• Violate the privacy or intellectual property rights of others;\n• Interfere with the Site’s functionality or security."],
      ["7. Intellectual Property", "All content on this Site, including logos, text, images, and software, is the property of [Your Business Name] and is protected by intellectual property laws. Unauthorized use is prohibited."],
      ["8. Privacy Policy", "Your use of the Site is also governed by our [Privacy Policy], which describes how we collect, use, and protect your personal information."],
      ["9. Disclaimers", "We make every effort to ensure the accuracy of product information, but we do not guarantee that the descriptions, images, or pricing on the Site are error-free or current. The Site is provided on an 'as-is' and 'as-available' basis."],
      ["10. Limitation of Liability", "To the maximum extent permitted by law, we shall not be liable for any indirect, incidental, or consequential damages arising from the use of the Site or products purchased."],
      ["11. Governing Law", "These Terms shall be governed by the laws of [Your State/Country], and any disputes shall be resolved in the courts of [Your Jurisdiction]."],
      ["12. Contact Us", "For any questions about these Terms, please contact us at:\nEmail:justharvst@gmail.com\nPhone: 9311234083\nAddress: : shop no 3, Darbaripur road, opposite tulip mandir, tulip chowk, sector 69, 122103"]
    ]
  },
  RefundReturns: {
    title: "Refund and Returns Policy",
    rows: [
      ["1. Overview", "At Justharvst , we aim to provide you with the best shopping experience. If you are not completely satisfied with your purchase, we’re here to help."],
      ["2. Perishable Goods", "Due to the nature of perishable items such as fresh fruits, vegetables, dairy, and other food products, we do not accept returns or offer refunds unless the item is spoiled or damaged upon delivery."],
      ["3. Non-Perishable Goods", "For non-perishable items such as packaged foods and dry goods, you may request a return or refund within 3 days of delivery if:\n• The item is damaged or defective\n• You received the wrong item\n• The item is expired on arrival"],
      ["4. Return Conditions", "To be eligible for a return:\n• The item must be unused and in its original packaging\n• A receipt or proof of purchase must be provided\n• The return request must be initiated within 3 days of delivery"],
      ["5. Refund Process", "Once we receive your return request and inspect the item, we will notify you of the approval or rejection of your refund. If approved, the refund will be processed back to your original method of payment within 7–10 business days."],
      ["6. Exchanges", "We only replace items if they are defective or damaged. If you need to exchange an item for the same one, contact us at [your email address]."],
      ["7. Return Pickup or Drop-off", "Depending on your location, we may offer a pickup service or request that you drop off the item at a designated location. Our team will coordinate with you after your return request is approved."],
      ["8. Contact Us", "If you have any questions about our Refund and Returns Policy, please contact us at:\nEmail: Justharvst@gmail.com\nPhone: 9311234083\nAddress: : shop no 3, Darbaripur road, opposite tulip mandir, tulip chowk, sector 69, 122103"]
    ]
  },
  DisclaimerPolicy: {
    title: "Disclaimer Policy",
    rows: [
      ["1. General Information", "The information provided on Justharvst  we  is for general informational purposes only. While we strive to ensure the accuracy and timeliness of product details, prices, and availability, we make no guarantees."],
      ["2. Product Descriptions", "We make every effort to provide accurate and up-to-date information for all products listed. However:\nActual product packaging and materials may contain more or different information than shown.\nImages are for illustration purposes only and may not represent the actual product.\nWe are not responsible for any discrepancies in product descriptions, labeling, or nutritional content."],
      ["3. Health and Allergy Disclaimer", "We do not provide medical or nutritional advice. Always read labels, warnings, and directions before using or consuming a product. If you have specific dietary needs or allergies:\nPlease consult with a healthcare professional before purchase.\nWe are not liable for any adverse reactions from products purchased on our site."],
      ["4. Third-Party Content and Links", "Our website may include links to third-party websites or services. We are not responsible for the content, accuracy, or practices of these third-party sites. Clicking on external links is at your own risk."],
      ["5. Limitation of Liability", "To the fullest extent permitted by law, [Your Website Name] shall not be liable for any direct, indirect, incidental, or consequential damages resulting from:\nThe use or inability to use the website or services;\nErrors or omissions in product content;\nDelays in delivery or service interruption;\nInaccurate pricing or out-of-stock items."],
      ["6. Changes to This Disclaimer", "We reserve the right to modify this disclaimer at any time. Changes will be posted on this page with an updated \"Effective Date.\" Continued use of the site after changes constitutes your agreement to the updated terms."],
      ["7. Contact Us", "If you have any questions regarding this Disclaimer Policy, please contact us:\nEmail justharvst@gmail.com\nPhone: 9311234083\nAddress: shop no 3, Darbaripur road, opposite tulip mandir, tulip chowk, sector 69, 122103"]
    ]
  },
  CopyrightPolicy: {
    title: "Copyright Policy",
    rows: [
      ["1. Ownership of Content", "All content on Justharvst, including but not limited to text, images, graphics, logos, icons, audio and video clips, downloads, and software, is the property of Vrindavan Agro Fresh or its content suppliers and is protected by applicable intellectual property and copyright laws."],
      ["2. Use of Website Content", "You may access and use the content on our website for personal and non-commercial purposes only.You may not:\nReproduce, distribute, or display content without written permission;\nModify or create derivative works based on the website content;\nUse any content for commercial purposes without express written consent."],
      ["3. Trademarks", "All trademarks, logos, brand names, and service marks displayed on the site are either our property or the property of third parties. You are not permitted to use any of these without prior written consent."],
      ["4. Copyright Infringement Notification", "If you believe your copyrighted material appears on our website without permission, please notify us by email with the subject line: \"Copyright Infringement Notice\" and include:\nA description of the copyrighted work;\nThe exact URL or location of the alleged infringing content;\nYour name, email, phone number, and address;\nA statement that you believe, in good faith, that the use is unauthorized;\nA statement, under penalty of perjury, that the information you provide is accurate and that you are the copyright owner or authorized to act on behalf of the owner.\nSend to: Email: justharvst@gmail.com"],
      ["5. Removal of Infringing Content", "Upon receiving a valid copyright complaint, we will promptly review the matter and, if appropriate, remove or disable access to the allegedly infringing material."],
      ["6. Contact Us", "If you have any questions regarding this policy, please contact us:\nEmail: justharvst@gmail.com\nPhone: 9311234083\nAddress: : shop no 3, Darbaripur road, opposite tulip mandir, tulip chowk, sector 69, 122103"]
    ]
  },
  AboutJustHarvst: {
    title: "About Just Harvst",
    rows: [
      ["Fresh groceries", "Just Harvst is built for fast daily grocery delivery with fresh produce, pantry items, dairy, snacks, and household essentials."],
      ["Service promise", "We focus on simple shopping, quick checkout, transparent prices, and helpful customer support."],
      ["Version", "Just Harvst mobile app 1.0"]
    ]
  }
};

const CONTACT_PATTERN = /([\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|\+?\d[\d()-]{7,}\d)/g;

function renderContactLinks(body) {
  return body.split(CONTACT_PATTERN).map((part, index) => {
    if (/^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(part)) {
      return <Text key={index} style={styles.link} onPress={() => Linking.openURL(`mailto:${part}`)}>{part}</Text>;
    }
    if (/^\+?\d[\d()-]{7,}\d$/.test(part)) {
      return <Text key={index} style={styles.link} onPress={() => Linking.openURL(`tel:${part.replace(/[^+\d]/g, "")}`)}>{part}</Text>;
    }
    return part;
  });
}

export default function SettingsInfoScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const page = pageCopy[route?.params?.page] || pageCopy.AboutJustHarvst;
  const goBack = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate("Settings"));

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={goBack} style={styles.iconCircle}>
          <Feather name="arrow-left" size={18} color={colors.text} />
        </Pressable>
        <Text numberOfLines={1} style={styles.headerTitle}>{page.title}</Text>
        <View style={styles.headerSpacer} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: 28 + insets.bottom }]}>
        {page.rows.map(([title, body]) => (
          <View key={title} style={styles.card}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.body}>{renderContactLinks(body)}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FB" },
  header: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, backgroundColor: colors.background, borderBottomWidth: 1, borderBottomColor: colors.faint },
  iconCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.faint, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, color: colors.text, fontSize: type.heading, fontWeight: "900" },
  headerSpacer: { width: 32 },
  content: { padding: 12, gap: 12 },
  card: { borderRadius: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.faint, padding: 12, gap: 8 },
  title: { color: colors.text, fontSize: type.heading, fontWeight: "900" },
  body: { color: colors.muted, fontSize: type.subheading, lineHeight: 18 },
  link: { color: colors.primary, textDecorationLine: "underline" }
});
