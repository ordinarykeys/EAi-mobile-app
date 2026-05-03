import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchBridgeState, parseBridgeUrl, postBridgeAction } from "./bridge";
import { ChatTab } from "./components/ChatTab";
import { CodeTab } from "./components/CodeTab";
import { QrConnectScreen } from "./components/QrConnectScreen";
import { SessionsTab } from "./components/SessionsTab";
import { StepsTab } from "./components/StepsTab";
import { theme } from "./theme";
import type { BridgeConfig, MobileSnapshot, PanelKey } from "./types";
import { displayTitle } from "./utils";
import { clearBridgeConfig, loadBridgeConfig, saveBridgeConfig } from "./storage";
import { hapticsError, hapticsLight, hapticsSuccess } from "./haptics";

const emptySnapshot: MobileSnapshot = {
  activeSessionId: null,
  sessions: [],
  messages: [],
  previewItems: [],
  steps: [],
  statusLine: null,
  isStreaming: false,
  updatedAt: 0,
};

export function MobileAgentApp() {
  const dimensions = useWindowDimensions();
  const [config, setConfig] = useState<BridgeConfig | null>(null);
  const [snapshot, setSnapshot] = useState<MobileSnapshot>(emptySnapshot);
  const [activePanel, setActivePanel] = useState<PanelKey>("chat");
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [keyboardInset, setKeyboardInset] = useState(0);
  const isMountedRef = useRef(true);
  const lastBackPressAtRef = useRef(0);

  const activeSession = useMemo(
    () => snapshot.sessions.find((item) => item.id === snapshot.activeSessionId) ?? snapshot.sessions[0] ?? null,
    [snapshot.activeSessionId, snapshot.sessions],
  );
  const maxLayoutWidth = dimensions.width > 700 ? 800 : "100%";
  const canUseBridge = !!config && isOnline;
  const headerTitle = activePanel === "chat" ? displayTitle(activeSession?.title, "") : panelTitle(activePanel);

  const refresh = useCallback(async (nextConfig = config) => {
    if (!nextConfig) return;
    try {
      const payload = await fetchBridgeState(nextConfig);
      if (!isMountedRef.current) return;
      setSnapshot(payload.snapshot ?? emptySnapshot);
      setIsOnline(true);
      setError(null);
    } catch (err) {
      if (!isMountedRef.current) return;
      setIsOnline(false);
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [config]);

  useEffect(() => {
    isMountedRef.current = true;
    loadBridgeConfig().then((saved) => {
      if (!saved || !isMountedRef.current) return;
      setConfig(saved);
      void refresh(saved);
    });
    return () => {
      isMountedRef.current = false;
    };
  }, [refresh]);

  useEffect(() => {
    if (!config) return;
    const timer = setInterval(() => {
      void refresh(config);
    }, 1100);
    return () => clearInterval(timer);
  }, [config, refresh]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (isScannerOpen) {
        setIsScannerOpen(false);
        return true;
      }
      if (activePanel !== "chat") {
        setActivePanel("chat");
        return true;
      }
      const now = Date.now();
      if (now - lastBackPressAtRef.current < 1800) {
        return false;
      }
      lastBackPressAtRef.current = now;
      if (Platform.OS === "android") {
        ToastAndroid.show("再返回一次退出 EAICoding", ToastAndroid.SHORT);
      }
      return true;
    });
    return () => subscription.remove();
  }, [activePanel, isScannerOpen]);

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSubscription = Keyboard.addListener(showEvent, (event) => {
      if (Platform.OS === "android") {
        setKeyboardInset(Math.max(0, event.endCoordinates.height - 10));
      }
    });
    const hideSubscription = Keyboard.addListener(hideEvent, () => {
      setKeyboardInset(0);
    });
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const connect = useCallback(async (value: string) => {
    setIsConnecting(true);
    try {
      const parsed = parseBridgeUrl(value);
      console.log("[mobile-bridge] connect", parsed.baseUrl);
      const payload = await fetchBridgeState(parsed);
      if (!isMountedRef.current) return;
      await saveBridgeConfig(parsed);
      setConfig(parsed);
      setSnapshot(payload.snapshot ?? emptySnapshot);
      setIsOnline(true);
      setError(null);
      setIsScannerOpen(false);
      setActivePanel("chat");
      void hapticsSuccess();
    } catch (err) {
      console.warn("[mobile-bridge] connect failed", err);
      setError(err instanceof Error ? err.message : String(err));
      void hapticsError();
    } finally {
      setIsConnecting(false);
    }
  }, [refresh]);

  const disconnect = useCallback(async () => {
    void hapticsLight();
    await clearBridgeConfig();
    setConfig(null);
    setSnapshot(emptySnapshot);
    setIsOnline(false);
    setError(null);
    setActivePanel("chat");
  }, []);

  const postAction = useCallback(async (action: Parameters<typeof postBridgeAction>[1]) => {
    if (!canUseBridge || !config) {
      throw new Error("请先扫码连接桌面端");
    }
    await postBridgeAction(config, action);
    await refresh(config);
  }, [canUseBridge, config, refresh]);

  const send = useCallback(async () => {
    const content = draft.trim();
    if (!content || snapshot.isStreaming) return;
    if (!canUseBridge) {
      setError("请先从右上角扫码连接桌面端");
      void hapticsError();
      return;
    }
    setDraft("");
    try {
      await postAction({ type: "send_message", content });
      void hapticsLight();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setDraft(content);
      void hapticsError();
    }
  }, [canUseBridge, draft, postAction, snapshot.isStreaming]);

  const createSession = useCallback(async () => {
    if (!canUseBridge) {
      setError("请先扫码连接桌面端");
      setIsScannerOpen(true);
      return;
    }
    try {
      await postAction({ type: "new_session" });
      void hapticsLight();
      setActivePanel("chat");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [canUseBridge, postAction]);

  const setActiveSession = useCallback(async (sessionId: string) => {
    try {
      await postAction({ type: "set_active_session", sessionId });
      setActivePanel("chat");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [postAction]);

  if (isScannerOpen) {
    return (
      <QrConnectScreen
        error={error}
        isConnecting={isConnecting}
        onScanned={connect}
        onBack={() => setIsScannerOpen(false)}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "right", "bottom", "left"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
        style={styles.app}
      >
        <View style={styles.header}>
          <View style={styles.headerWrap}>
            <View style={[styles.headerRow, { maxWidth: maxLayoutWidth }]}>
              {activePanel === "chat" ? (
                <View style={styles.logoBox}>
                  <Text style={styles.logoText}>E</Text>
                </View>
              ) : (
                <Pressable style={styles.headerIconButton} onPress={() => setActivePanel("chat")} hitSlop={12}>
                  <Ionicons name={Platform.OS === "ios" ? "chevron-back" : "arrow-back"} size={Platform.OS === "ios" ? 25 : 23} color={theme.colors.headerTint} />
                </Pressable>
              )}
              <View style={styles.titleBox}>
                {headerTitle ? (
                  <Text style={styles.title} numberOfLines={1}>
                    {headerTitle}
                  </Text>
                ) : null}
              </View>
              {activePanel === "chat" ? (
                <Pressable
                  style={styles.headerIconButton}
                  onPress={() => setIsScannerOpen(true)}
                  hitSlop={12}
                >
                  <Ionicons name="add-outline" size={27} color={theme.colors.headerTint} />
                </Pressable>
              ) : (
                <View style={styles.headerIconButton} />
              )}
            </View>
          </View>
        </View>

        <View style={styles.content}>
          {activePanel === "chat" ? <ChatTab messages={snapshot.messages} isOnline={canUseBridge} /> : null}
          {activePanel === "code" ? <CodeTab previewItems={snapshot.previewItems} /> : null}
          {activePanel === "steps" ? <StepsTab steps={snapshot.steps} /> : null}
          {activePanel === "sessions" ? (
            <SessionsTab
              sessions={snapshot.sessions}
              activeSessionId={snapshot.activeSessionId}
              onSelect={setActiveSession}
              onDisconnect={disconnect}
            />
          ) : null}
        </View>

        {error ? <Text style={styles.inlineError} numberOfLines={2}>{error}</Text> : null}

        {activePanel === "chat" ? <View style={styles.panelActions}>
          <Pressable style={styles.panelActionButton} onPress={createSession} hitSlop={8}>
            <Ionicons name="add-outline" size={22} color={theme.colors.textSecondary} />
          </Pressable>
          <Pressable style={styles.panelActionButton} onPress={() => setActivePanel("sessions")} hitSlop={8}>
            <Ionicons name="albums-outline" size={20} color={theme.colors.textSecondary} />
          </Pressable>
          <Pressable style={styles.panelActionButton} onPress={() => setActivePanel("code")} hitSlop={8}>
            <Ionicons name="code-slash-outline" size={20} color={theme.colors.textSecondary} />
          </Pressable>
          <Pressable style={styles.panelActionButton} onPress={() => setActivePanel("steps")} hitSlop={8}>
            <Ionicons name="terminal-outline" size={20} color={theme.colors.textSecondary} />
          </Pressable>
        </View> : null}

        {activePanel === "chat" ? <View style={[styles.footer, keyboardInset > 0 && { paddingBottom: keyboardInset + 8 }]}>
          <View style={styles.composer}>
            <View style={styles.composerStatus}>
              <View
                style={[
                  styles.statusDot,
                  snapshot.isStreaming && styles.statusBusy,
                  !isOnline && styles.statusOffline,
                ]}
              />
              <Text style={styles.statusText}>{snapshot.isStreaming ? "处理中" : isOnline ? "在线" : "断开"}</Text>
            </View>
            <View style={styles.composerInputRow}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              multiline
              placeholder={canUseBridge ? "躺着也能继续写代码" : "右上角扫码连接桌面端"}
              placeholderTextColor={theme.colors.inputPlaceholder}
              style={styles.composerInput}
            />
            <Pressable
              style={[styles.sendButton, (!draft.trim() || snapshot.isStreaming) && styles.sendButtonDisabled]}
              onPress={send}
              disabled={!draft.trim() || snapshot.isStreaming}
            >
              <Ionicons name="arrow-up" size={19} color={theme.colors.primaryButtonText} />
            </Pressable>
            </View>
          </View>
        </View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function panelTitle(panel: PanelKey): string {
  switch (panel) {
    case "code":
      return "代码";
    case "steps":
      return "过程";
    case "sessions":
      return "会话";
    case "chat":
    default:
      return "EAICoding";
  }
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.headerBackground,
  },
  app: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.headerBackground,
  },
  headerWrap: {
    width: "100%",
    alignItems: "center",
  },
  headerRow: {
    width: "100%",
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Platform.select({ ios: 8, default: 16 }),
  },
  titleBox: {
    flex: 1,
    height: "100%",
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  title: {
    color: theme.colors.headerTint,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600",
    width: "100%",
    textAlign: "center",
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: theme.colors.success,
  },
  statusBusy: {
    backgroundColor: theme.colors.busy,
  },
  statusOffline: {
    backgroundColor: theme.colors.offline,
  },
  statusText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
  },
  headerIconButton: {
    width: 44,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  logoBox: {
    width: 44,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    color: theme.colors.headerTint,
    fontSize: 19,
    fontWeight: "800",
  },
  panelActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
    paddingTop: 8,
    paddingBottom: 4,
    backgroundColor: theme.colors.background,
  },
  panelActionButton: {
    width: 36,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  inlineError: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.xs,
    color: theme.colors.warning,
    fontSize: 12,
    textAlign: "center",
  },
  footer: {
    alignItems: "center",
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: theme.colors.background,
  },
  composer: {
    width: "100%",
    maxWidth: 800,
    overflow: "hidden",
    borderRadius: Platform.select({ android: 20, default: 16 }),
    backgroundColor: theme.colors.inputBackground,
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 8,
  },
  composerStatus: {
    minHeight: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingBottom: 2,
  },
  composerInputRow: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  composerInput: {
    flex: 1,
    maxHeight: 126,
    minHeight: 40,
    paddingHorizontal: 0,
    paddingVertical: 8,
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  sendButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primaryButton,
  },
  sendButtonDisabled: {
    opacity: 0.45,
  },
});
