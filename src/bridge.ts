import type { BridgeConfig, BridgeStateResponse, MobileActionPayload, MobileSnapshot } from "./types";

const requestTimeoutMs = 8000;
const timeoutErrorMessage = "连接桌面端超时，请确认手机和电脑在同一局域网，并允许防火墙访问手机模式端口";

function normalizeBaseUrl(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

function withToken(path: string, token: string): string {
  const joiner = path.includes("?") ? "&" : "?";
  return `${path}${joiner}token=${encodeURIComponent(token)}`;
}

export function parseBridgeUrl(input: string): BridgeConfig {
  const text = input.trim();
  if (!text) {
    throw new Error("请扫描桌面端二维码");
  }

  let url: URL;
  try {
    url = new URL(text);
  } catch {
    throw new Error("二维码不是 EAICoding 手机连接地址");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("二维码连接协议不正确");
  }

  const token = url.searchParams.get("token") ?? "";
  if (!token) {
    throw new Error("二维码缺少连接令牌");
  }

  return {
    baseUrl: normalizeBaseUrl(`${url.protocol}//${url.host}`),
    token,
  };
}

export async function fetchBridgeState(config: BridgeConfig): Promise<BridgeStateResponse> {
  const text = await requestBridgeText(withToken(`${config.baseUrl}/api/state`, config.token), {
    method: "GET",
  });

  let payload: BridgeStateResponse;
  try {
    payload = JSON.parse(text) as BridgeStateResponse;
  } catch {
    throw new Error("桌面端返回内容不是有效的手机桥状态");
  }

  if (!payload.ok) {
    throw new Error("二维码已过期，请在桌面端重新打开手机连接二维码");
  }

  return {
    ...payload,
    snapshot: normalizeSnapshot(payload.snapshot),
  };
}

export async function postBridgeAction(
  config: BridgeConfig,
  action: MobileActionPayload,
): Promise<void> {
  await requestBridgeText(withToken(`${config.baseUrl}/api/actions`, config.token), {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(action),
  });
}

function normalizeSnapshot(snapshot: Partial<MobileSnapshot> | null | undefined): MobileSnapshot {
  return {
    activeSessionId: snapshot?.activeSessionId ?? null,
    sessions: Array.isArray(snapshot?.sessions) ? snapshot.sessions : [],
    messages: Array.isArray(snapshot?.messages) ? snapshot.messages : [],
    previewItems: Array.isArray(snapshot?.previewItems) ? snapshot.previewItems : [],
    steps: Array.isArray(snapshot?.steps) ? snapshot.steps : [],
    statusLine: snapshot?.statusLine ?? null,
    isStreaming: Boolean(snapshot?.isStreaming),
    updatedAt: typeof snapshot?.updatedAt === "number" ? snapshot.updatedAt : 0,
  };
}

async function requestBridgeText(url: string, init: RequestInit): Promise<string> {
  const controller = new AbortController();

  try {
    const response = await withTimeout(fetch(url, {
      ...init,
      signal: controller.signal,
    }), requestTimeoutMs, () => controller.abort());
    const text = await response.text();
    if (!response.ok) {
      if (response.status === 403) {
        throw new Error("二维码已过期，请在桌面端重新打开手机连接二维码");
      }
      throw new Error(text || `HTTP ${response.status}`);
    }
    return text;
  } catch (err) {
    if (err instanceof Error) {
      if (err.name === "AbortError") {
        throw new Error(timeoutErrorMessage);
      }
      if (/Network request failed|Failed to fetch|Load failed/i.test(err.message)) {
        throw new Error("无法访问桌面端，请确认手机和电脑在同一局域网，桌面端手机模式正在运行，且防火墙已放行");
      }
      throw err;
    }
    throw new Error(String(err));
  }
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, onTimeout: () => void): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      onTimeout();
      reject(new Error(timeoutErrorMessage));
    }, timeoutMs);
  });

  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}
