import { useEffect, useMemo, useRef } from "react";
import { FlatList, InteractionManager, StyleSheet, Text, View } from "react-native";
import { theme } from "../theme";
import type { MobileSnapshotMessage } from "../types";
import { messageText } from "../utils";

interface ChatTabProps {
  messages: MobileSnapshotMessage[];
  isOnline: boolean;
}

export function ChatTab({ messages, isOnline }: ChatTabProps) {
  const listRef = useRef<FlatList<MobileSnapshotMessage>>(null);
  const visibleMessages = useMemo(
    () => messages.filter((message) => message.role === "user" || message.role === "assistant"),
    [messages],
  );
  const scrollKey = visibleMessages
    .map((message) => `${message.id}:${message.content.length}:${message.html?.length ?? 0}:${message.isStreaming ? 1 : 0}`)
    .join("|");

  const scrollToLatest = () => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  };

  useEffect(() => {
    if (visibleMessages.length === 0) return;
    const task = InteractionManager.runAfterInteractions(scrollToLatest);
    return () => task.cancel();
  }, [scrollKey, visibleMessages.length]);

  if (visibleMessages.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>
          {isOnline ? "手机已连接。这里发送的每句话都会进入桌面端同一个 AI Coding 流程。" : "右上角菜单扫码连接桌面端。连接后就可以在手机上继续对话。"}
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      ref={listRef}
      data={visibleMessages}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      onContentSizeChange={scrollToLatest}
      onLayout={scrollToLatest}
      renderItem={({ item }) => {
        const isUser = item.role === "user";
        return (
          <View style={[styles.messageRow, isUser ? styles.userRow : styles.assistantRow]}>
            <View style={[styles.message, isUser ? styles.userBubble : styles.assistantContent]}>
              <Text style={styles.messageText}>{messageText(item.content, item.html)}</Text>
            </View>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {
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
  messageRow: {
    width: "100%",
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  userRow: {
    alignItems: "flex-end",
  },
  assistantRow: {
    alignItems: "stretch",
  },
  message: {
    maxWidth: "100%",
  },
  userBubble: {
    maxWidth: "100%",
    borderRadius: 12,
    backgroundColor: theme.colors.userMessageBackground,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  assistantContent: {
    alignSelf: "stretch",
    marginHorizontal: 0,
    borderRadius: 16,
  },
  messageText: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 23,
  },
});
