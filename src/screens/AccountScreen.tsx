import React, { useMemo } from "react";
import {
  Alert,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ViewStyle,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";

import { TERMS_OF_USE_URL } from "../constants/legalUrls";
import type { AccountStackParamList } from "../navigation/accountStackTypes";
import WorkerModeSwitchButton from "../components/WorkerModeSwitchButton";
import { useUser } from "../contexts/UserContext";

type AccountScreenProps = {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onOpenHelp?: () => void;
  onOpenWorkerApp?: () => void;
  onOpenMemberInfo?: () => void;
  /** Khi user chưa là Partner và bấm "Đăng ký ngay" trên banner App Thợ */
  onRegisterPartner?: () => void;
  /** Admin: màn duyệt đơn Partner */
  onOpenPartnerApplicationsAdmin?: () => void;
};

type MenuItem = {
  label: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
};

/** Palette: cam ấm TaskNow, nền nhóm xám nhẹ, chữ đậm nhưng không “gắt”. */
const C = {
  canvas: "#F2F2F7",
  card: "#FFFFFF",
  orange: "#FF8A00",
  orangeDeep: "#E67700",
  iconTint: "#FF933A",
  iconBg: "#FFF3E8",
  text: "#1C1C1E",
  textMuted: "#8E8E93",
  chevron: "#C7C7CC",
  sep: "rgba(60, 60, 67, 0.14)",
  green: "#27AE60",
  greenBtn: "#09C451",
};

const iosShadow = {
  shadowColor: "#000",
  shadowOpacity: 0.07,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
};
const cardShadow = Platform.select<ViewStyle>({
  ios: iosShadow,
  android: { elevation: 3 },
});

const accountMenuLoggedIn: MenuItem[] = [
  { label: "Hồ sơ cá nhân", icon: "account-outline" },
  { label: "Địa chỉ đã lưu", icon: "map-marker-outline" },
  { label: "Lịch sử giao dịch", icon: "history" },
  { label: "Ưu đãi của tôi", icon: "gift-outline" },
  { label: "Tasker yêu thích", icon: "account-heart-outline" },
  { label: "Danh sách chặn", icon: "card-account-phone-outline" },
];

const utilities: MenuItem[] = [
  { label: "tPay", icon: "wallet-outline" },
  { label: "tRewards", icon: "medal-outline" },
  { label: "Gói ưu đãi", icon: "ticket-percent-outline" },
  { label: "Mời bạn bè", icon: "heart-outline" },
];

const supports: MenuItem[] = [
  { label: "Trợ giúp", icon: "help-circle-outline" },
  { label: "Cài đặt", icon: "cog-outline" },
  { label: "Về TaskNow", icon: "information-outline" },
];

function SectionItem({
  item,
  onPress,
  chevronTint,
}: {
  item: MenuItem;
  onPress?: () => void;
  chevronTint?: string;
}) {
  const chevronColor = chevronTint ?? C.chevron;
  const row = (
    <>
      <View style={styles.sectionItemLeft}>
        <View style={styles.sectionIconWrap}>
          <MaterialCommunityIcons name={item.icon} size={21} color={C.iconTint} />
        </View>
        <Text style={styles.sectionItemText}>{item.label}</Text>
      </View>
      <Ionicons name="chevron-forward" size={17} color={chevronColor} />
    </>
  );

  if (onPress) {
    return (
      <Pressable
        style={({ pressed }) => [styles.sectionItem, pressed && styles.sectionItemPressed]}
        onPress={onPress}
        android_ripple={{ color: "rgba(0,0,0,0.06)" }}
      >
        {row}
      </Pressable>
    );
  }

  return <View style={styles.sectionItem}>{row}</View>;
}

function MenuGroup({
  items,
  chevronTint,
  onItemPress,
}: {
  items: MenuItem[];
  chevronTint?: string;
  onItemPress?: (item: MenuItem) => void;
}) {
  return (
    <View style={[styles.groupCard, cardShadow]}>
      {items.map((item, index) => (
        <View key={item.label}>
          <SectionItem
            item={item}
            chevronTint={chevronTint}
            onPress={onItemPress ? () => onItemPress(item) : undefined}
          />
          {index < items.length - 1 ? <View style={styles.separator} /> : null}
        </View>
      ))}
    </View>
  );
}

function FeedbackBubble({ emoji }: { emoji: string }) {
  return (
    <View style={styles.feedbackBubbleOuter}>
      <View style={styles.feedbackBubbleInner}>
        <Text style={styles.feedbackBubbleEmoji} allowFontScaling={false}>
          {emoji}
        </Text>
      </View>
    </View>
  );
}

export default function AccountScreen({
  onOpenLogin,
  onOpenRegister,
  onOpenHelp,
  onOpenWorkerApp,
  onOpenMemberInfo,
  onRegisterPartner,
  onOpenPartnerApplicationsAdmin,
}: AccountScreenProps) {
  const { user, logout } = useUser();
  const navigation = useNavigation<NativeStackNavigationProp<AccountStackParamList>>();

  const displayName = useMemo(() => {
    if (!user) return "";
    const raw =
      user.displayName?.trim() ||
      user.phoneNumber?.trim() ||
      user.email?.trim() ||
      "";
    return raw || "Khách";
  }, [user]);

  const isLoggedIn = !!user?.authUid;

  const membershipLabel = user?.isVipMember ? "Hội viên VIP" : "Hạng Thành viên";

  const comingSoon = () => {
    Alert.alert("TaskNow", "Tính năng đang được hoàn thiện.");
  };

  const openSavedAddresses = () => {
    const tabNav = navigation.getParent();
    (tabNav as { navigate: (name: string, params?: object) => void } | undefined)?.navigate("Home", {
      screen: "BookingFlow",
      params: {
        screen: "AddressSelect",
        params: {},
      },
    });
  };

  const handleLoggedInMenuItem = (item: MenuItem) => {
    if (item.label === "Hồ sơ cá nhân") {
      navigation.navigate("PersonalProfile");
      return;
    }
    if (item.label === "Địa chỉ đã lưu") {
      openSavedAddresses();
      return;
    }
    if (item.label === "Lịch sử giao dịch") {
      navigation.navigate("TPay", { initialTab: "history" });
      return;
    }
    if (item.label === "Ưu đãi của tôi") {
      navigation.navigate("Promotions");
      return;
    }
    if (item.label === "Tasker yêu thích") {
      navigation.navigate("FavoriteTaskers");
      return;
    }
    if (item.label === "Danh sách chặn") {
      navigation.navigate("BlockedTaskers");
      return;
    }
    comingSoon();
  };

  const handleUtilityItem = (item: MenuItem) => {
    if (item.label === "tPay") {
      navigation.navigate("TPay", { initialTab: "account" });
      return;
    }
    comingSoon();
  };

  const handleSupportItem = (item: MenuItem) => {
    if (item.label === "Trợ giúp") {
      onOpenHelp?.();
      return;
    }
    if (item.label === "Cài đặt") {
      navigation.navigate("Settings");
      return;
    }
    if (item.label === "Về TaskNow") {
      const url = TERMS_OF_USE_URL;
      if (url) {
        Linking.openURL(url).catch(() => Alert.alert("TaskNow", "Không mở được liên kết."));
      } else {
        Alert.alert(
          "Về TaskNow",
          "TaskNow — nền tảng đặt dịch vụ tiện lợi, minh bạch và an toàn.",
        );
      }
      return;
    }
    comingSoon();
  };

  const confirmLogout = () => {
    Alert.alert("Đăng xuất", "Bạn có chắc muốn đăng xuất?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Đăng xuất",
        style: "destructive",
        onPress: () => {
          logout().catch(() => {});
        },
      },
    ]);
  };

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.safeCanvas} edges={["top"]}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.screenTitle}>Tài khoản</Text>

          <View style={[styles.authCard, cardShadow]}>
            <View style={styles.authIllustrationWrap}>
              <LinearGradient colors={["#FFF5EC", "#FFFFFF"]} style={styles.authIllustration}>
                <MaterialCommunityIcons name="account-circle-outline" size={46} color="#D1D5DB" />
              </LinearGradient>
            </View>

            <Text style={styles.authTitle}>Bạn chưa đăng nhập/ đăng ký</Text>
            <Text style={styles.authSubtitle}>Vui lòng đăng nhập/ đăng ký để tiếp tục nhé</Text>

            <View style={styles.authButtonsRow}>
              <TouchableOpacity activeOpacity={0.92} style={styles.registerBtn} onPress={onOpenRegister}>
                <Text style={styles.registerBtnText}>Đăng ký</Text>
              </TouchableOpacity>

              <TouchableOpacity activeOpacity={0.92} style={styles.loginBtn} onPress={onOpenLogin}>
                <Text style={styles.loginBtnText}>Đăng nhập</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.sectionHeading}>Tiện ích</Text>
          <MenuGroup items={utilities} onItemPress={handleUtilityItem} />

          <Text style={styles.sectionHeading}>Hỗ trợ</Text>
          <MenuGroup
            items={supports.filter((s) => s.label !== "Về TaskNow")}
            onItemPress={(item) => {
              if (item.label === "Trợ giúp") onOpenHelp?.();
              else if (item.label === "Cài đặt") navigation.navigate("Settings");
              else comingSoon();
            }}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeCanvas} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle}>Tài khoản</Text>

        <View style={[styles.profileCard, cardShadow]}>
          <View style={styles.profileTop}>
            <View style={styles.avatarRing}>
              <View style={styles.avatarOuter}>
                {user?.avatarUri ? (
                  <Image source={{ uri: user.avatarUri }} style={styles.avatarImage} />
                ) : (
                  <MaterialCommunityIcons name="account" size={38} color="#B0B0B8" />
                )}
              </View>
            </View>
            <View style={styles.profileTextCol}>
              <Text style={styles.profileName} numberOfLines={1}>
                {displayName}
              </Text>
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={onOpenMemberInfo}
                disabled={!onOpenMemberInfo}
                accessibilityRole="button"
                accessibilityLabel="Thông tin thành viên và điểm thưởng"
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
              >
                <LinearGradient
                  colors={[C.orange, C.orangeDeep]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.memberBadge}
                >
                  <Text style={styles.memberBadgeText}>{membershipLabel}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <Text style={[styles.sectionHeading, styles.sectionHeadingAfterCard]}>Tài khoản</Text>
        <MenuGroup items={accountMenuLoggedIn} chevronTint={C.chevron} onItemPress={handleLoggedInMenuItem} />

        {user?.role === "admin" ? (
          <>
            <Text style={styles.sectionHeading}>Quản trị</Text>
            <MenuGroup
              items={[{ label: "Duyệt đăng ký Partner", icon: "account-check-outline" }]}
              chevronTint={C.chevron}
              onItemPress={() => onOpenPartnerApplicationsAdmin?.()}
            />
          </>
        ) : null}

        <Text style={styles.sectionHeading}>Tiện ích</Text>
        <MenuGroup items={utilities} chevronTint={C.chevron} onItemPress={handleUtilityItem} />

        <Text style={styles.sectionHeading}>Hỗ trợ</Text>
        <MenuGroup items={supports} chevronTint={C.chevron} onItemPress={handleSupportItem} />

        <LinearGradient
          colors={["#FFF6EE", "#FFEDD9"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.feedbackCard, cardShadow]}
        >
          <View style={styles.feedbackRow}>
            <View style={styles.feedbackTextCol}>
              <Text style={styles.feedbackTitle}>Phản hồi</Text>
              <Text style={styles.feedbackBody}>
                TaskNow rất mong nhận được phản hồi từ bạn để cải thiện và nâng cao chất lượng dịch vụ ngày một tốt
                hơn.
              </Text>
              <TouchableOpacity style={styles.feedbackBtn} activeOpacity={0.9} onPress={comingSoon}>
                <Text style={styles.feedbackBtnText}>Gửi phản hồi</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.feedbackIllustration}>
              <FeedbackBubble emoji="😊" />
              <View style={styles.feedbackBubbleOverlap}>
                <FeedbackBubble emoji="😮" />
              </View>
              <View style={styles.feedbackBubbleOverlap}>
                <FeedbackBubble emoji="😍" />
              </View>
            </View>
          </View>
        </LinearGradient>

        <Text style={styles.sectionHeading}>Không gian thợ</Text>
        <WorkerModeSwitchButton variant="banner" onRegisterPartner={onRegisterPartner} />

        <TouchableOpacity style={styles.logoutBtn} activeOpacity={0.88} onPress={confirmLogout}>
          <Text style={styles.logoutBtnText}>Đăng xuất</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeCanvas: {
    flex: 1,
    backgroundColor: C.canvas,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 150,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: C.text,
    marginBottom: 20,
    letterSpacing: Platform.OS === "ios" ? -0.6 : undefined,
  },

  authCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 22,
    marginBottom: 4,
  },
  authIllustrationWrap: {
    alignItems: "center",
    marginBottom: 14,
  },
  authIllustration: {
    width: 88,
    height: 88,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,138,0,0.12)",
  },
  authTitle: {
    textAlign: "center",
    fontSize: 17,
    fontWeight: "700",
    color: C.text,
    letterSpacing: -0.2,
  },
  authSubtitle: {
    marginTop: 8,
    textAlign: "center",
    fontSize: 15,
    lineHeight: 21,
    color: C.textMuted,
    fontWeight: "400",
  },
  authButtonsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 22,
  },
  registerBtn: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8F8EE",
  },
  registerBtnText: {
    color: C.green,
    fontSize: 16,
    fontWeight: "700",
  },
  loginBtn: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.greenBtn,
  },
  loginBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  profileCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 4,
  },
  profileTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  avatarRing: {
    padding: 3,
    borderRadius: 999,
    backgroundColor: "rgba(255,138,0,0.18)",
  },
  avatarOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#EFEFF4",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  avatarImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  profileTextCol: {
    flex: 1,
    gap: 10,
    justifyContent: "center",
    minHeight: 72,
  },
  profileName: {
    fontSize: 21,
    fontWeight: "700",
    color: C.text,
    letterSpacing: Platform.OS === "ios" ? -0.45 : undefined,
  },
  memberBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    ...Platform.select({
      ios: {
        shadowColor: C.orangeDeep,
        shadowOpacity: 0.28,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
      },
      android: { elevation: 3 },
    }),
  },
  memberBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.2,
  },

  sectionHeading: {
    marginTop: 22,
    marginBottom: 10,
    marginLeft: 2,
    fontSize: 16,
    fontWeight: "700",
    color: C.text,
    letterSpacing: Platform.OS === "ios" ? -0.35 : undefined,
  },
  sectionHeadingAfterCard: {
    marginTop: 26,
  },

  groupCard: {
    backgroundColor: C.card,
    borderRadius: 16,
    overflow: "hidden",
  },
  sectionItem: {
    minHeight: 54,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.card,
  },
  sectionItemPressed: {
    backgroundColor: "rgba(0,0,0,0.025)",
  },
  sectionItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
    paddingVertical: 4,
  },
  sectionIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.iconBg,
  },
  sectionItemText: {
    fontSize: 16,
    fontWeight: "500",
    color: C.text,
    flexShrink: 1,
    letterSpacing: Platform.OS === "ios" ? -0.24 : undefined,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: C.sep,
    marginLeft: 68,
  },

  feedbackCard: {
    marginTop: 6,
    borderRadius: 18,
    padding: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,138,0,0.15)",
  },
  feedbackRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 12,
  },
  feedbackTextCol: {
    flex: 1,
    gap: 10,
    justifyContent: "center",
    paddingRight: 4,
  },
  feedbackTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: C.orangeDeep,
    letterSpacing: -0.2,
  },
  feedbackBody: {
    fontSize: 13,
    lineHeight: 19,
    color: "#6B6560",
    fontWeight: "400",
  },
  feedbackBtn: {
    alignSelf: "flex-start",
    marginTop: 4,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: C.orange,
    backgroundColor: "rgba(255,255,255,0.85)",
  },
  feedbackBtnText: {
    color: C.orangeDeep,
    fontWeight: "700",
    fontSize: 14,
    letterSpacing: 0.1,
  },
  feedbackIllustration: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingTop: 6,
    paddingRight: 2,
  },
  feedbackBubbleOverlap: {
    marginLeft: -12,
  },
  feedbackBubbleOuter: {
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
  },
  feedbackBubbleInner: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,138,0,0.2)",
  },
  feedbackBubbleEmoji: {
    fontSize: 26,
    lineHeight: 30,
  },

  workerCard: {
    marginTop: 2,
    borderRadius: 16,
    backgroundColor: C.card,
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(14,165,233,0.12)",
  },
  workerEntryLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  workerIconWrap: {
    marginTop: 1,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#E8F6FC",
    alignItems: "center",
    justifyContent: "center",
  },
  workerTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: C.text,
    letterSpacing: -0.15,
  },
  workerSub: {
    marginTop: 5,
    color: C.textMuted,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "400",
  },

  logoutBtn: {
    marginTop: 28,
    alignItems: "center",
    paddingVertical: 14,
  },
  logoutBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#C93434",
    letterSpacing: 0.1,
  },
});
