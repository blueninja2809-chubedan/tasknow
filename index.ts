import "react-native-gesture-handler";
import { registerRootComponent } from "expo";
import { StyleSheet } from "react-native";

import App from "./App";

const GLOBAL_FONT_SCALE = 0.94;
const MIN_FONT_SIZE = 10;
const roundTypography = (value: number) => Number(value.toFixed(2));

const adjustStyleTypography = (style: unknown) => {
  if (!style || typeof style !== "object" || Array.isArray(style)) {
    return style;
  }

  const nextStyle: Record<string, unknown> = { ...(style as Record<string, unknown>) };

  if (typeof nextStyle.fontSize === "number") {
    nextStyle.fontSize = Math.max(
      MIN_FONT_SIZE,
      roundTypography((nextStyle.fontSize as number) * GLOBAL_FONT_SCALE)
    );
  }

  if (typeof nextStyle.lineHeight === "number") {
    nextStyle.lineHeight = roundTypography((nextStyle.lineHeight as number) * GLOBAL_FONT_SCALE);
  }

  return nextStyle;
};

const originalStyleSheetCreate = StyleSheet.create;
StyleSheet.create = ((styles: Record<string, unknown>) => {
  const adjustedStyles = Object.fromEntries(
    Object.entries(styles).map(([styleName, styleValue]) => [
      styleName,
      adjustStyleTypography(styleValue),
    ])
  ) as Record<string, unknown>;

  return originalStyleSheetCreate(adjustedStyles as never);
}) as typeof StyleSheet.create;

registerRootComponent(App);
