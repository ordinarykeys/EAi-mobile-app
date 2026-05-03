import { Octicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { hapticsSuccess } from "../haptics";
import { theme } from "../theme";
import type { MobileSnapshotPreview } from "../types";
import { stripHtml } from "../utils";

interface CodeTabProps {
  previewItems: MobileSnapshotPreview[];
}

export function CodeTab({ previewItems }: CodeTabProps) {
  const item = previewItems[0];
  const [copied, setCopied] = useState(false);

  if (!item) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>桌面端提取或生成易语言代码后，会在这里同步显示。</Text>
      </View>
    );
  }

  const code = item.code || stripHtml(item.html ?? "");

  const copyCode = async () => {
    await Clipboard.setStringAsync(code);
    setCopied(true);
    void hapticsSuccess();
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle} numberOfLines={1}>
            {item.title || "易语言代码"}
          </Text>
          <Pressable style={styles.copyButton} onPress={copyCode} hitSlop={10}>
            <Octicons name={copied ? "check" : "copy"} size={16} color={theme.colors.textSecondary} />
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <Text selectable style={styles.codeText}>
            {code}
          </Text>
        </ScrollView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.groupedBackground,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 38,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    lineHeight: 22,
    textAlign: "center",
  },
  panel: {
    overflow: "hidden",
    borderRadius: 12,
    backgroundColor: theme.colors.codeBackground,
  },
  panelHeader: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.divider,
    backgroundColor: theme.colors.surface,
  },
  panelTitle: {
    flex: 1,
    color: theme.colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  copyButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  codeText: {
    minWidth: "100%",
    padding: 16,
    color: theme.colors.text,
    fontFamily: Platform.select({ android: "monospace", default: "Menlo" }),
    fontSize: 12,
    lineHeight: 19,
  },
});
