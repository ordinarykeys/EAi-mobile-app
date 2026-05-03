import AsyncStorage from "@react-native-async-storage/async-storage";
import { BridgeConfig } from "./types";

let memoryConfig: BridgeConfig | null = null;
const bridgeConfigKey = "eaicoding.bridgeConfig.v1";

export async function loadBridgeConfig(): Promise<BridgeConfig | null> {
  if (memoryConfig) return memoryConfig;
  const raw = await AsyncStorage.getItem(bridgeConfigKey);
  if (!raw) return null;
  try {
    memoryConfig = JSON.parse(raw) as BridgeConfig;
    return memoryConfig;
  } catch {
    await AsyncStorage.removeItem(bridgeConfigKey);
    return null;
  }
}

export async function saveBridgeConfig(config: BridgeConfig): Promise<void> {
  memoryConfig = config;
  await AsyncStorage.setItem(bridgeConfigKey, JSON.stringify(config));
}

export async function clearBridgeConfig(): Promise<void> {
  memoryConfig = null;
  await AsyncStorage.removeItem(bridgeConfigKey);
}
