import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from "expo-camera";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { hapticsLight } from "../haptics";
import { theme } from "../theme";

interface QrConnectScreenProps {
  error: string | null;
  isConnecting: boolean;
  onBack: () => void;
  onScanned: (value: string) => void;
}

export function QrConnectScreen({ error, isConnecting, onBack, onScanned }: QrConnectScreenProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanLocked, setScanLocked] = useState(false);
  const wasConnectingRef = useRef(false);

  const handleBarcodeScanned = useCallback((result: BarcodeScanningResult) => {
    if (scanLocked || isConnecting) return;
    setScanLocked(true);
    void hapticsLight();
    onScanned(result.data);
  }, [isConnecting, onScanned, scanLocked]);

  const resetScan = useCallback(() => {
    void hapticsLight();
    setScanLocked(false);
  }, []);

  useEffect(() => {
    if (isConnecting) {
      wasConnectingRef.current = true;
      return;
    }
    if (wasConnectingRef.current && error) {
      wasConnectingRef.current = false;
      setScanLocked(false);
    }
  }, [error, isConnecting]);

  const canUseCamera = permission?.granted;

  return (
    <SafeAreaView style={styles.screen} edges={["top", "right", "bottom", "left"]}>
      <View style={styles.header}>
        <Pressable style={styles.headerIcon} onPress={onBack} hitSlop={15}>
          <Ionicons name="chevron-back" size={28} color={theme.colors.headerTint} />
        </Pressable>
        <Text style={styles.title}>EAICoding</Text>
        <Text style={styles.subtitle}>扫描桌面端二维码连接</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.scannerPanel}>
          {canUseCamera ? (
            <View style={styles.cameraWrap}>
              <CameraView
                style={styles.camera}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                onBarcodeScanned={scanLocked ? undefined : handleBarcodeScanned}
              />
              <View style={styles.mask}>
                <View style={styles.scanBox}>
                  <View style={[styles.corner, styles.cornerTopLeft]} />
                  <View style={[styles.corner, styles.cornerTopRight]} />
                  <View style={[styles.corner, styles.cornerBottomLeft]} />
                  <View style={[styles.corner, styles.cornerBottomRight]} />
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.permissionPanel}>
              <Text style={styles.permissionTitle}>需要相机权限</Text>
              <Text style={styles.permissionText}>允许后即可扫码连接桌面端。</Text>
            <Pressable style={styles.primaryButton} onPress={requestPermission}>
              <Ionicons name="camera-outline" size={18} color={theme.colors.primaryButtonText} />
              <Text style={styles.primaryButtonText}>开启相机</Text>
            </Pressable>
            </View>
          )}
        </View>

        <View style={styles.actionRow}>
          {isConnecting ? (
            <View style={styles.connecting}>
              <ActivityIndicator color={theme.colors.text} />
              <Text style={styles.connectingText}>连接中</Text>
            </View>
          ) : (
          <Pressable style={styles.secondaryButton} onPress={resetScan}>
            <Ionicons name="scan-outline" size={16} color={theme.colors.textSecondary} />
            <Text style={styles.secondaryButtonText}>重新扫码</Text>
          </Pressable>
          )}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </SafeAreaView>
  );
}

const cornerSize = 28;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: theme.colors.headerBackground,
  },
  headerIcon: {
    position: "absolute",
    left: 16,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flexShrink: 1,
    color: theme.colors.headerTint,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "600",
    textAlign: "center",
  },
  subtitle: {
    position: "absolute",
    bottom: -16,
    left: 16,
    right: 16,
    color: theme.colors.headerTint,
    opacity: 0.7,
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingTop: 24,
  },
  scannerPanel: {
    marginHorizontal: 16,
    height: 330,
    overflow: "hidden",
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
  },
  cameraWrap: {
    flex: 1,
  },
  camera: {
    ...StyleSheet.absoluteFillObject,
  },
  mask: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.16)",
  },
  scanBox: {
    width: 218,
    height: 218,
    borderRadius: 18,
  },
  corner: {
    position: "absolute",
    width: cornerSize,
    height: cornerSize,
    borderColor: "#ffffff",
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 12,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 12,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 12,
  },
  cornerBottomRight: {
    right: 0,
    bottom: 0,
    borderRightWidth: 4,
    borderBottomWidth: 4,
    borderBottomRightRadius: 12,
  },
  permissionPanel: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing.xl,
  },
  permissionTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  permissionText: {
    marginTop: theme.spacing.sm,
    color: theme.colors.textSecondary,
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
  },
  actionRow: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: theme.spacing.md,
  },
  connecting: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  connectingText: {
    color: theme.colors.textSecondary,
    fontSize: 13,
  },
  primaryButton: {
    flexDirection: "row",
    gap: 8,
    marginTop: theme.spacing.lg,
    minHeight: 42,
    minWidth: 120,
    borderRadius: theme.radius.xl,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primaryButton,
  },
  primaryButtonText: {
    color: theme.colors.primaryButtonText,
    fontSize: 14,
    fontWeight: "700",
  },
  secondaryButton: {
    flexDirection: "row",
    gap: 6,
    minHeight: 40,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.xl,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surface,
  },
  secondaryButtonText: {
    color: theme.colors.textSecondary,
    fontSize: 13,
  },
  error: {
    color: theme.colors.warning,
    textAlign: "center",
    marginTop: theme.spacing.sm,
    fontSize: 13,
    lineHeight: 20,
  },
});
