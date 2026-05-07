import { Platform } from "react-native";

/**
 * Worker (Partner) color palette — TaskNow Partner app.
 * Khác biệt rõ với theme khách (cam) để user nhận biết đang ở app thợ.
 */
export const workerColors = {
  primary: "#0D9488",
  primaryDeep: "#0F766E",
  primarySoft: "#CCFBF1",
  primaryFaint: "#F0FDFA",

  accent: "#F59E0B",
  accentSoft: "#FEF3C7",

  danger: "#EF4444",
  success: "#10B981",

  bg: "#F5F7FA",
  surface: "#FFFFFF",
  surfaceAlt: "#F8FAFC",

  text: "#0F172A",
  textMuted: "#64748B",
  textSubtle: "#94A3B8",

  border: "#E2E8F0",
  divider: "#EEF2F6",

  onPrimary: "#FFFFFF",
};

export const workerRadius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  pill: 999,
};

export const workerShadow = Platform.select({
  ios: {
    shadowColor: "#0F172A",
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  android: { elevation: 3 },
}) as object;

export const workerShadowSoft = Platform.select({
  ios: {
    shadowColor: "#0F172A",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
  android: { elevation: 2 },
}) as object;

export const formatVnd = (value: number) =>
  `${new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(value)} đ`;
