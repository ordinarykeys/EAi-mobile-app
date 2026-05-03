export type PanelKey = "chat" | "code" | "steps" | "sessions";

export interface MobileSnapshotSession {
  id: string;
  title: string;
  updatedAt: number;
  lastMessagePreview: string;
}

export interface MobileSnapshotMessage {
  id: string;
  role: "user" | "assistant" | string;
  content: string;
  timestamp: number;
  isStreaming?: boolean;
  html?: string;
}

export interface MobileSnapshotPreview {
  id: string;
  title: string;
  code: string;
  html?: string;
  sourceLabel: string;
  stepIndex: number;
}

export interface MobileSnapshotStep {
  index: number;
  label: string;
  detail: string;
}

export interface MobileSnapshot {
  activeSessionId: string | null;
  sessions: MobileSnapshotSession[];
  messages: MobileSnapshotMessage[];
  previewItems: MobileSnapshotPreview[];
  steps: MobileSnapshotStep[];
  statusLine: string | null;
  isStreaming: boolean;
  updatedAt: number;
}

export interface BridgeConfig {
  baseUrl: string;
  token: string;
}

export interface BridgeStateResponse {
  ok: boolean;
  serverTime: number;
  snapshot: MobileSnapshot;
}

export interface MobileActionPayload {
  type: "send_message" | "set_active_session" | "new_session" | "quick_action";
  content?: string;
  sessionId?: string;
  prompt?: string;
}
