import { SyncPayload } from '../types/quiz';

export const SYNC_CHANNEL_NAME = 'do_vui_kinh_thanh_sync_v2';
export const SYNC_STORAGE_STATE_KEY = 'do_vui_kinh_thanh_live_payload_v2';
export const SYNC_STORAGE_HEARTBEAT_KEY = 'do_vui_kinh_thanh_player_heartbeat_v2';

export type SyncMessage =
  | { type: 'STATE_UPDATE'; payload: SyncPayload }
  | { type: 'REQUEST_STATE' }
  | { type: 'OPERATOR_PING' }
  | { type: 'PLAYER_HELLO'; timestamp: number }
  | { type: 'PLAYER_PING'; timestamp: number }
  | { type: 'PLAYER_BYE' };

export function isRunningInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function createSyncChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return null;
  }
  try {
    return new BroadcastChannel(SYNC_CHANNEL_NAME);
  } catch {
    return null;
  }
}

export function writeLivePayloadToStorage(payload: SyncPayload): void {
  try {
    localStorage.setItem(SYNC_STORAGE_STATE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors on very large payloads
  }
}

export function readLivePayloadFromStorage(): SyncPayload | null {
  try {
    const raw = localStorage.getItem(SYNC_STORAGE_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SyncPayload;
    if (parsed && parsed.presentation && Array.isArray(parsed.round2) && Array.isArray(parsed.round3)) {
      return parsed;
    }
  } catch {
    // Ignore parse error
  }
  return null;
}

export function writePlayerHeartbeat(timestamp: number): void {
  try {
    localStorage.setItem(SYNC_STORAGE_HEARTBEAT_KEY, String(timestamp));
  } catch {
    // Ignore storage error
  }
}

export function clearPlayerHeartbeat(): void {
  try {
    localStorage.removeItem(SYNC_STORAGE_HEARTBEAT_KEY);
  } catch {
    // Ignore storage error
  }
}
