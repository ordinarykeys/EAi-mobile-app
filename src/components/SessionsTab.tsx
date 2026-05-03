import { Ionicons } from "@expo/vector-icons";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../theme";
import type { MobileSnapshotSession } from "../types";

interface SessionsTabProps {
  sessions: MobileSnapshotSession[];
  activeSessionId: string | null;
  onSelect: (sessionId: string) => void;
  onDisconnect: () => void;
}

export function SessionsTab({ sessions, activeSessionId, onSelect, onDisconnect }: SessionsTabProps) {
  if (sessions.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>暂无会话。</Text>
        <Pressable style={styles.disconnectButton} onPress={onDisconnect}>
          <Text style={styles.disconnectText}>断开连接</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionHeaderText}>会话</Text>
      </View>
      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <Pressable
            style={[
              styles.row,
              item.id === activeSessionId && styles.rowActive,
              index === sessions.length - 1 && styles.rowLast,
            ]}
            onPress={() => onSelect(item.id)}
          >
            <View style={styles.sessionIcon}>
              <Ionicons name="chatbubble-ellipses-outline" size={22} color={theme.colors.textSecondary} />
            </View>
            <View style={styles.sessionContent}>
              <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.preview} numberOfLines={1}>{item.lastMessagePreview || "暂无消息"}</Text>
            </View>
          </Pressable>
        )}
        ListFooterComponent={
          <Pressable style={styles.disconnectButton} onPress={onDisconnect}>
            <Text style={styles.disconnectText}>断开连接</Text>
          </Pressable>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.groupedBackground,
  },
  list: {
    marginHorizontal: 16,
    marginBottom: 16,
    overflow: "hidden",
    borderRadius: 12,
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
  row: {
    minHeight: 88,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 16,
    backgroundColor: theme.colors.surface,
    marginBottom: 1,
  },
  rowActive: {
    backgroundColor: theme.colors.surfaceSelected,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  title: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "500",
  },
  preview: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },
  sessionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surfaceHigh,
  },
  sessionContent: {
    flex: 1,
    minWidth: 0,
  },
  sectionHeader: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 8,
  },
  sectionHeaderText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    fontWeight: "600",
  },
  disconnectButton: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 16,
    minHeight: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surfaceHigh,
  },
  disconnectText: {
    color: theme.colors.textSecondary,
    fontSize: 13,
  },
});
