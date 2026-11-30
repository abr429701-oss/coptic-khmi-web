import { Platform } from "react-native";
import { CLOUDFLARE_NOTIFICATIONS_URL } from "@/hooks/useExpoPushNotifications";

// Web Push for the installed iOS PWA (iOS 16.4+). Works only when the app is
// installed on the Home Screen and only after a user gesture grants the
// notification permission. Subscriptions are stored by the Cloudflare worker
// (D1 table webpush_subscriptions); sending happens from the same worker.

export function isWebPushSupported(): boolean {
  if (Platform.OS !== "web" || typeof window === "undefined") return false;
  return (
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function isInstalledPwa(): boolean {
  if (Platform.OS !== "web" || typeof window === "undefined") return false;
  const standalone = (window.navigator as any).standalone === true;
  const displayMode = window.matchMedia?.("(display-mode: standalone)")?.matches === true;
  return standalone || displayMode;
}

export function getWebPushPermission(): "granted" | "denied" | "default" | "unsupported" {
  if (!isWebPushSupported()) return "unsupported";
  return Notification.permission;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

export type WebPushSubscribeResult =
  | { ok: true }
  | { ok: false; reason: "unsupported" | "not_installed" | "denied" | "dismissed" | "server" | "error"; detail?: string };

// Must be called from a direct user gesture (button tap) - iOS rejects
// permission requests fired without one.
export async function subscribeToWebPush(language: string): Promise<WebPushSubscribeResult> {
  if (!isWebPushSupported()) return { ok: false, reason: "unsupported" };
  if (!isInstalledPwa()) return { ok: false, reason: "not_installed" };
  try {
    const permission = await Notification.requestPermission();
    if (permission === "denied") return { ok: false, reason: "denied" };
    if (permission !== "granted") return { ok: false, reason: "dismissed" };

    const keyRes = await fetch(`${CLOUDFLARE_NOTIFICATIONS_URL}/v1/webpush/vapid-public-key`);
    if (!keyRes.ok) return { ok: false, reason: "server", detail: `vapid_key_http_${keyRes.status}` };
    const { publicKey } = await keyRes.json();
    if (!publicKey) return { ok: false, reason: "server", detail: "vapid_key_missing" };

    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
    });
    const subJson = subscription.toJSON();

    const regRes = await fetch(`${CLOUDFLARE_NOTIFICATIONS_URL}/v1/webpush/register`, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // CORS-simple, like the sheet writes
      body: JSON.stringify({
        endpoint: subJson.endpoint,
        keys: subJson.keys,
        language: language === "ar" || language === "en" ? language : "all",
        platform: "ios-pwa",
      }),
    });
    if (!regRes.ok) return { ok: false, reason: "server", detail: `register_http_${regRes.status}` };
    return { ok: true };
  } catch (e: any) {
    return { ok: false, reason: "error", detail: String(e?.message || e).slice(0, 120) };
  }
}

export async function getExistingSubscriptionEndpoint(): Promise<string | null> {
  if (!isWebPushSupported()) return null;
  try {
    const registration = await navigator.serviceWorker.ready;
    const sub = await registration.pushManager.getSubscription();
    return sub?.endpoint ?? null;
  } catch {
    return null;
  }
}
