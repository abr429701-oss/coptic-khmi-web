import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useLang } from "@/contexts/LanguageContext";
import { useThemeColors } from "@/hooks/useThemeColors";
import {
  isWebPushSupported,
  isInstalledPwa,
  getWebPushPermission,
  subscribeToWebPush,
  getExistingSubscriptionEndpoint,
} from "@/components/webPush";

type State =
  | "checking"
  | "unsupported"      // old iOS / not Safari-PWA capable: hide
  | "not_installed"    // browsing in Safari: explain install first
  | "denied"           // user blocked notifications in iOS settings
  | "ready"            // can subscribe (button active)
  | "subscribing"
  | "subscribed"
  | "error";

// Shown inside the sync/download sheet. iOS requires the permission prompt to
// come from a real tap, so this stays a manual button, never an auto-prompt.
export function WebPushEnableButton() {
  const { lang } = useLang();
  const colors = useThemeColors();
  const [state, setState] = useState<State>("checking");
  const [detail, setDetail] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!isWebPushSupported()) { if (alive) setState("unsupported"); return; }
      if (!isInstalledPwa()) { if (alive) setState("not_installed"); return; }
      const permission = getWebPushPermission();
      if (permission === "denied") { if (alive) setState("denied"); return; }
      if (permission === "granted") {
        const endpoint = await getExistingSubscriptionEndpoint();
        if (alive) setState(endpoint ? "subscribed" : "ready");
        return;
      }
      if (alive) setState("ready");
    })();
    return () => { alive = false; };
  }, []);

  if (Platform.OS !== "web" || state === "unsupported" || state === "checking") return null;

  const ar = lang === "ar";
  const labels = {
    enable: ar ? "فعّل الإشعارات" : "Enable notifications",
    subscribed: ar ? "الإشعارات مفعّلة على هذا الجهاز" : "Notifications are on for this device",
    notInstalled: ar
      ? "لاستقبال الإشعارات: ثبّت التطبيق على الشاشة الرئيسية أولاً (مشاركة ← إضافة إلى الشاشة الرئيسية) ثم افتحه وارجع هنا"
      : "To get notifications: install the app to your Home Screen first (Share → Add to Home Screen), then reopen it",
    denied: ar
      ? "الإشعارات محظورة من إعدادات الايفون لهذا التطبيق. فعّلها من الإعدادات ثم ارجع"
      : "Notifications are blocked in iPhone Settings for this app. Enable them there, then come back",
    failed: ar ? "ما حصلش اشتراك. حاول تاني" : "Subscription failed. Try again",
  };

  if (state === "not_installed" || state === "denied") {
    return (
      <View style={[styles.box, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Feather name="bell-off" size={18} color="#C8A951" />
        <Text style={[styles.hint, { color: colors.textSecondary, textAlign: ar ? "right" : "left", writingDirection: ar ? "rtl" : "ltr" }]}>
          {state === "denied" ? labels.denied : labels.notInstalled}
        </Text>
      </View>
    );
  }

  if (state === "subscribed") {
    return (
      <View style={[styles.box, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Feather name="bell" size={18} color="#4CAF50" />
        <Text style={[styles.hint, { color: colors.textSecondary, textAlign: ar ? "right" : "left", writingDirection: ar ? "rtl" : "ltr" }]}>
          {labels.subscribed}
        </Text>
        <View style={styles.greenDot} />
      </View>
    );
  }

  return (
    <View style={{ gap: 8 }}>
      <TouchableOpacity
        style={[styles.button, { backgroundColor: state === "error" ? "#8B0000" : "#C8A951" }]}
        disabled={state === "subscribing"}
        onPress={async () => {
          setState("subscribing");
          const result = await subscribeToWebPush(lang);
          if (result.ok) { setState("subscribed"); return; }
          if (result.reason === "denied") { setState("denied"); return; }
          if (result.reason === "not_installed") { setState("not_installed"); return; }
          if (result.reason === "unsupported") { setState("unsupported"); return; }
          setDetail(result.detail || result.reason);
          setState("error");
        }}
        activeOpacity={0.85}
      >
        {state === "subscribing" ? (
          <ActivityIndicator color="#1a1a1a" />
        ) : (
          <>
            <Feather name="bell" size={18} color="#1a1a1a" />
            <Text style={styles.buttonText}>{labels.enable}</Text>
          </>
        )}
      </TouchableOpacity>
      {state === "error" ? (
        <Text style={[styles.errorText, { color: "#E57373" }]}>{labels.failed}{detail ? ` (${detail})` : ""}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  hint: { flex: 1, fontSize: 13, fontFamily: "Cairo_400Regular", lineHeight: 20 },
  greenDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#4CAF50" },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 13,
  },
  buttonText: { color: "#1a1a1a", fontSize: 15, fontFamily: "Cairo_700Bold" },
  errorText: { fontSize: 12, fontFamily: "Cairo_400Regular", textAlign: "center" },
});
