import React from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { useWebSafeArea } from "@/components/webSafeArea";
import type { WebDailyCardData } from "@/hooks/useDailyWord";

// In-app version of the Android daily notification (web / iPhone home-screen app).
export function WebDailyCard({ card, onClose, onOpen }: { card: WebDailyCardData | null; onClose: () => void; onOpen: () => void }) {
  const insets = useWebSafeArea();
  if (Platform.OS !== "web" || !card) return null;
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", bottom: insets.bottom + 16, left: 12, right: 12, zIndex: 99999 }}>
      <Pressable
        onPress={card.entryId ? onOpen : onClose}
        accessibilityRole="button"
        style={{ backgroundColor: "#2a2a2a", borderColor: "#8B0000", borderWidth: 1, borderRadius: 16, padding: 14, shadowColor: "#000", shadowOpacity: 0.5, shadowRadius: 12 }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="close" style={{ padding: 10, margin: -10 }}>
            <Text style={{ color: "#aaa", fontSize: 18 }}>✕</Text>
          </Pressable>
          <Text style={{ color: "#D4AF37", fontSize: 15, fontWeight: "700", textAlign: "right", flex: 1, marginStart: 12 }}>{card.title}</Text>
        </View>
        <Text style={{ color: "#fff", fontSize: 15, lineHeight: 24, marginTop: 8, textAlign: "right", writingDirection: "rtl" } as any}>{card.body}</Text>
      </Pressable>
    </View>
  );
}
