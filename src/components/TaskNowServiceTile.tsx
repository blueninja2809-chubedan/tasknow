import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import type { TaskNowServiceItem } from "../data/tasknowServices";

type Props = {
  item: TaskNowServiceItem;
  onPress: () => void;
  /** «Khám phá»: plus / minus trên icon; «Trang chủ»: không hiện badge. */
  badge?: "plus" | "minus" | "none";
  /** Khi badge là plus hoặc minus — không kích hoạt `onPress` của ô. */
  onBadgePress?: () => void;
  /** Ô trong cột lưới có wrapper — chiều ngang = 100% cột (tránh % lồng %). */
  fillColumn?: boolean;
};

export default function TaskNowServiceTile({
  item,
  onPress,
  badge = "none",
  onBadgePress,
  fillColumn = false,
}: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.88}
      style={[styles.tile, fillColumn ? styles.tileFillColumn : null]}
      onPress={onPress}
    >
      <View style={styles.iconOuter}>
        <LinearGradient
          colors={["#FFF7F0", "#FFE8D4"]}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.85, y: 1 }}
          style={styles.iconGradient}
        >
          <MaterialCommunityIcons name={item.icon} size={28} color="#FF9556" />
        </LinearGradient>
        {badge === "plus" ? (
          <Pressable
            style={styles.plusBadge}
            hitSlop={8}
            onPress={(e) => {
              e?.stopPropagation?.();
              onBadgePress?.();
            }}
          >
            <Ionicons name="add" size={15} color="#FFFFFF" />
          </Pressable>
        ) : null}
        {badge === "minus" ? (
          <Pressable
            style={styles.minusBadge}
            hitSlop={8}
            onPress={(e) => {
              e?.stopPropagation?.();
              onBadgePress?.();
            }}
          >
            <Ionicons name="remove" size={14} color="#FFFFFF" />
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {item.title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: "23%",
    marginBottom: 4,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 11,
    paddingHorizontal: 5,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(0, 0, 0, 0.06)",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
      },
      android: {
        elevation: 2,
      },
    }),
  },
  tileFillColumn: {
    width: "100%",
  },
  iconOuter: {
    position: "relative",
    marginBottom: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  iconGradient: {
    width: 54,
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255, 149, 86, 0.22)",
  },
  plusBadge: {
    position: "absolute",
    top: -5,
    right: -8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#27AE60",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 1 },
      },
      android: {
        elevation: 2,
      },
    }),
  },
  minusBadge: {
    position: "absolute",
    top: -5,
    right: -8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#94A3B8",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 1 },
      },
      android: {
        elevation: 2,
      },
    }),
  },
  title: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "500",
    color: "#333333",
    textAlign: "center",
    minHeight: 30,
    letterSpacing: Platform.OS === "ios" ? -0.15 : undefined,
  },
});
