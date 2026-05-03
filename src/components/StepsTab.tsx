import { Octicons } from "@expo/vector-icons";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { theme } from "../theme";
import type { MobileSnapshotStep } from "../types";

interface StepsTabProps {
  steps: MobileSnapshotStep[];
}

export function StepsTab({ steps }: StepsTabProps) {
  if (steps.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>开始一次 AI Coding 后，这里会同步显示工具调用、编译和处理过程。</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={steps}
      keyExtractor={(item) => `${item.index}-${item.label}`}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <View style={styles.step}>
          <View style={styles.stepIcon}>
            <Octicons name="terminal" size={16} color={theme.colors.textSecondary} />
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>第 {item.index} 步 · {item.label}</Text>
            <Text style={styles.stepDetail}>{item.detail}</Text>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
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
  step: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 1,
  },
  stepIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surfaceHigh,
  },
  stepContent: {
    flex: 1,
    minWidth: 0,
  },
  stepTitle: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  stepDetail: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 19,
    marginTop: theme.spacing.xs,
  },
});
