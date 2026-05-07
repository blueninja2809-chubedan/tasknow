import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useRef, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import {
  Alert,
  Dimensions,
  Image,
  ImageBackground,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView, initialWindowMetrics, useSafeAreaInsets } from "react-native-safe-area-context";
import ThemeLoadingScreen from "./src/components/ThemeLoadingScreen";
import BottomTabs from "./src/navigation/BottomTabs";
import WorkerRootStack from "./src/navigation/WorkerRootStack";
import { AppModeProvider, useAppMode } from "./src/contexts/AppModeContext";
import { FavoriteServicesProvider } from "./src/contexts/FavoriteServicesContext";
import { MarketplaceProvider } from "./src/contexts/MarketplaceContext";
import { NotificationProvider } from "./src/contexts/NotificationContext";
import { UserData, UserProvider, useUser } from "./src/contexts/UserContext";
import { signInUserAccountWithPhone, signUpWithPhone } from "./src/lib/supabaseService";
import { formatErrorMessage } from "./src/lib/formatErrorMessage";

type OnboardingSlide = {
  key: string;
  icon: string;
  title: string;
  description: string;
};
type ServiceItem = {
  id: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
};
type RootScreen = "home" | "login" | "register";
type AuthReturnTab = "Home" | "Account";

export const theme = {
  colors: {
    primary: "#FF8A00",
    primarySoft: "#FFF3E6",
    accent: "#19B56B",
    text: "#1F2937",
    subtext: "#6B7280",
    bg: "#F7F8FA",
    card: "#FFFFFF",
    border: "#ECEEF2",
  },
  radius: {
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
    pill: 999,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
  },
  shadow: {
    card: {
      shadowColor: "#000",
      shadowOpacity: 0.06,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
    },
  },
};

const { width } = Dimensions.get("window");

const cardShadow = Platform.select({
  ios: {
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  android: {
    elevation: 3,
  },
});

const ONBOARDING_DONE_KEY = "tasknow_onboarding_done_v1";

const onboardingSlides: OnboardingSlide[] = [
  {
    key: "simple",
    icon: "🧹",
    title: "Đơn giản",
    description: "Đặt lịch dễ dàng. Có ngay Tasker trong vòng 60 phút.",
  },
  {
    key: "quality",
    icon: "✨",
    title: "Dịch vụ chất lượng",
    description: "Tasker chuyên nghiệp, được tuyển dụng và đào tạo kỹ càng.",
  },
  {
    key: "safety",
    icon: "🛡️",
    title: "An toàn",
    description: "Tasker đáng tin cậy với thông tin rõ ràng, an tâm khi sử dụng.",
  },
];

type RewardItemType = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
};

const services: ServiceItem[] = [
  { id: "1", title: "Sửa chữa & Bảo trì gia đình", icon: "tools" },
  { id: "2", title: "Điện lạnh & Thiết bị gia dụng", icon: "fridge-outline" },
  { id: "3", title: "Lắp đặt & Thi công", icon: "hammer-screwdriver" },
  { id: "4", title: "Lắp ráp nội thất", icon: "sofa-outline" },
  { id: "5", title: "Vệ sinh & Dọn dẹp", icon: "broom" },
  { id: "6", title: "Chuyển nhà & Vận chuyển", icon: "truck-fast-outline" },
  { id: "7", title: "Sân vườn & Ngoài trời", icon: "flower-outline" },
  { id: "8", title: "Công nghệ & IT tại nhà", icon: "laptop" },
  { id: "9", title: "Giao việc & Hỗ trợ cá nhân", icon: "account-wrench-outline" },
  { id: "10", title: "Sơn sửa & Cải tạo nhà", icon: "home-outline" },
  { id: "11", title: "Dịch vụ doanh nghiệp", icon: "briefcase-outline" },
];

const rewardCards: RewardItemType[] = [
  {
    id: "1",
    title: "Voucher 20.000đ",
    subtitle: "Ưu đãi ăn uống",
    image:
      "https://images.unsplash.com/photo-1519821172141-b5d8d1f79cbb?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "2",
    title: "Voucher giảm 20%",
    subtitle: "Dịch vụ giặt",
    image:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "3",
    title: "Voucher 100.000đ",
    subtitle: "Làm đẹp tại nhà",
    image:
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1200&auto=format&fit=crop",
  },
];

const upcomingBookings = [
  { id: "b1", date: "Thứ 4, 09:00", service: "Dọn dẹp nhà", address: "Quận 7, TP.HCM" },
  { id: "b2", date: "Thứ 6, 14:00", service: "Giặt ủi", address: "Quận 4, TP.HCM" },
];

const historyBookings = [
  { id: "h1", date: "02/04", service: "Tổng vệ sinh", status: "Hoàn thành" },
  { id: "h2", date: "30/03", service: "Dọn dẹp nhà", status: "Hoàn thành" },
];

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <UserProvider>
          <AppModeProvider>
            <NotificationProvider>
              <MarketplaceProvider>
                <FavoriteServicesProvider>
                  <AppContent />
                </FavoriteServicesProvider>
              </MarketplaceProvider>
            </NotificationProvider>
          </AppModeProvider>
        </UserProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function AppContent() {
  const { mode } = useAppMode();
  const [isInitializing, setIsInitializing] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [rootScreen, setRootScreen] = useState<RootScreen>("home");
  const [authReturnTab, setAuthReturnTab] = useState<AuthReturnTab>("Home");

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const [value] = await Promise.all([
          AsyncStorage.getItem(ONBOARDING_DONE_KEY),
          new Promise((resolve) => setTimeout(resolve, 1800)),
        ]);
        setHasSeenOnboarding(value === "1");
      } finally {
        setIsInitializing(false);
      }
    };
    bootstrap();
  }, []);

  const completeOnboarding = async () => {
    await AsyncStorage.setItem(ONBOARDING_DONE_KEY, "1");
    setHasSeenOnboarding(true);
  };

  const returnToTabs = () => {
    setRootScreen("home");
  };

  const openLoginFrom = (tab: AuthReturnTab) => {
    setAuthReturnTab(tab);
    setRootScreen("login");
  };

  const openRegisterFrom = (tab: AuthReturnTab) => {
    setAuthReturnTab(tab);
    setRootScreen("register");
  };

  return (
    <>
      {isInitializing ? (
        <SafeAreaView style={styles.loaderSafeArea} edges={["top", "right", "bottom", "left"]}>
          <ThemeLoadingScreen text="Đang khởi động Tasknow..." />
        </SafeAreaView>
      ) : !hasSeenOnboarding ? (
        <OnboardingScreen onFinish={completeOnboarding} />
      ) : (
        <>
          <SafeAreaView style={styles.safeArea} edges={["right", "left"]}>
            <StatusBar style="dark" />
            {rootScreen === "register" ? (
              <RegisterScreen onBack={returnToTabs} onOpenLogin={() => setRootScreen("login")} />
            ) : rootScreen === "login" ? (
              <LoginScreen onBack={returnToTabs} onOpenRegister={() => setRootScreen("register")} />
            ) : (
              <NavigationContainer>
                <View style={styles.root}>
                  <View style={styles.content}>
                    {mode === "worker" ? (
                      <WorkerRootStack />
                    ) : (
                      <BottomTabs
                        initialRouteName={authReturnTab}
                        onOpenHomeLogin={() => openLoginFrom("Home")}
                        onOpenAccountLogin={() => openLoginFrom("Account")}
                        onOpenAccountRegister={() => openRegisterFrom("Account")}
                      />
                    )}
                  </View>
                </View>
              </NavigationContainer>
            )}
          </SafeAreaView>
        </>
      )}
    </>
  );
}

function OnboardingScreen({ onFinish }: { onFinish: () => Promise<void> }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { width } = useWindowDimensions();
  const sliderRef = useRef<ScrollView | null>(null);

  const onSlideEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const nextIndex = Math.round(offsetX / width);
    setCurrentSlide(nextIndex);
  };

  const onNext = async () => {
    if (currentSlide >= onboardingSlides.length - 1) {
      await onFinish();
      return;
    }
    const nextIndex = currentSlide + 1;
    sliderRef.current?.scrollTo({ x: nextIndex * width, animated: true });
    setCurrentSlide(nextIndex);
  };

  return (
    <SafeAreaView style={styles.onboardingSafeArea}>
      <StatusBar style="dark" />
      <View style={styles.topStrip} />

      <ScrollView
        ref={sliderRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onSlideEnd}
        contentContainerStyle={styles.onboardingScroll}
      >
        {onboardingSlides.map((slide) => (
          <View key={slide.key} style={[styles.slidePage, { width }]}>
            <View style={styles.illustrationWrap}>
              <View style={styles.illustrationCircle} />
              <Text style={styles.illustrationEmoji}>{slide.icon}</Text>
            </View>
            <Text style={styles.slideTitle}>{slide.title}</Text>
            <Text style={styles.slideDescription}>{slide.description}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.onboardingFooter}>
        <Pressable onPress={onFinish}>
          <Text style={styles.skipText}>Bỏ qua</Text>
        </Pressable>

        <View style={styles.dotsRow}>
          {onboardingSlides.map((slide, index) => (
            <View
              key={slide.key}
              style={[styles.dot, currentSlide === index ? styles.dotActive : styles.dotInactive]}
            />
          ))}
        </View>

        <Pressable style={styles.nextButton} onPress={onNext}>
          <Text style={styles.nextButtonText}>›</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function HeaderBlock({ onOpenLogin }: { onOpenLogin: () => void }) {
  const insets = useSafeAreaInsets();

  return (
    <>
      <StatusBar style="light" translucent backgroundColor="transparent" />

      <LinearGradient
        colors={["#F97316", "#FB923C", "#FED7AA"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.headerWrap, { paddingTop: insets.top + 28 }]}
      >
        <View style={styles.headerBlob1} />
        <View style={styles.headerBlob2} />
        <View style={styles.headerBlob3} />

        <View style={styles.headerTopRow}>
          <Text style={styles.headerHello}>Xin chào</Text>

          <TouchableOpacity activeOpacity={0.88} style={styles.chatBtn}>
            <Ionicons name="chatbubble-ellipses-outline" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity activeOpacity={0.92} style={styles.authOuter} onPress={onOpenLogin}>
          <View style={styles.authInner}>
            <Text style={styles.authText}>Đăng nhập / Tạo tài khoản</Text>
          </View>
        </TouchableOpacity>
      </LinearGradient>
    </>
  );
}

function BannerBlock() {
  return (
    <View style={styles.bannerWrap}>
      <LinearGradient
        colors={["#FF8A00", "#F97316", "#FDBA74"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.bannerImage}
      >
        <View style={styles.bannerGlass}>
          <Text style={styles.bannerLabel}>TaskNow</Text>
          <Text style={styles.bannerTitle}>Đăng việc nhanh, có thợ nhận ngay</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

function ServiceItemCard({ item }: { item: ServiceItem }) {
  return (
    <TouchableOpacity activeOpacity={0.88} style={styles.serviceCard}>
      <View style={styles.serviceIconWrap}>
        <MaterialCommunityIcons name={item.icon} size={32} color="#F59E0B" />
      </View>

      <Text style={styles.serviceTitle} numberOfLines={2}>
        {item.title}
      </Text>
    </TouchableOpacity>
  );
}

function ServicesBlock() {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Dịch vụ</Text>
        <TouchableOpacity activeOpacity={0.85}>
          <Text style={styles.sectionLink}>Xem tất cả</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.servicesGrid}>
        {services.map((item) => (
          <ServiceItemCard key={item.id} item={item} />
        ))}
      </View>
    </View>
  );
}

function RewardCard({ item }: { item: RewardItemType }) {
  return (
    <TouchableOpacity activeOpacity={0.9} style={styles.rewardCard}>
      <ImageBackground source={{ uri: item.image }} style={styles.rewardImage} imageStyle={styles.rewardImageStyle}>
        <LinearGradient
          colors={["rgba(0,0,0,0.02)", "rgba(0,0,0,0.24)", "rgba(0,0,0,0.46)"]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.rewardOverlay}
        >
          <View style={styles.rewardChip}>
            <Text style={styles.rewardChipText}>tRewards</Text>
          </View>

          <View style={styles.rewardTextWrap}>
            <Text style={styles.rewardTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.rewardSubtitle} numberOfLines={1}>
              {item.subtitle}
            </Text>
          </View>
        </LinearGradient>
      </ImageBackground>
    </TouchableOpacity>
  );
}

function RewardsBlock() {
  return (
    <View style={styles.rewardsWrap}>
      <View style={[styles.sectionHeaderRow, styles.rewardsHeaderRow]}>
        <Text style={styles.sectionTitle}>tRewards</Text>
        <TouchableOpacity activeOpacity={0.85} style={styles.arrowOnlyBtn}>
          <Feather name="chevron-right" size={20} color="#22C55E" />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.rewardsScrollContent}
      >
        {rewardCards.map((item) => (
          <RewardCard key={item.id} item={item} />
        ))}
      </ScrollView>
    </View>
  );
}

function normalizePhone(value: string) {
  return value.replace(/[^\d]/g, "");
}

function HomeScreen({ onOpenLogin }: { onOpenLogin: () => void }) {
  return (
    <View style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <HeaderBlock onOpenLogin={onOpenLogin} />
        <ServicesBlock />
        <RewardsBlock />
      </ScrollView>
    </View>
  );
}

function LoginScreen({
  onBack,
  onOpenRegister,
}: {
  onBack: () => void;
  onOpenRegister: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { setUser } = useUser();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [rememberLogin, setRememberLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const normalizedPhone = useMemo(() => normalizePhone(phone), [phone]);

  const isValidPhone = useMemo(() => {
    return /^0\d{9,10}$/.test(normalizedPhone);
  }, [normalizedPhone]);

  const canSubmit = isValidPhone && password.trim().length >= 6 && !submitting;

  const handleLogin = async () => {
    if (!isValidPhone) {
      Alert.alert("Số điện thoại không hợp lệ", "Vui lòng nhập số điện thoại hợp lệ.");
      return;
    }

    if (password.trim().length < 6) {
      Alert.alert("Mật khẩu không hợp lệ", "Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    try {
      setSubmitting(true);
      const signedInUser = await signInUserAccountWithPhone(normalizedPhone, password);
      if (!signedInUser) {
        Alert.alert("Đăng nhập thất bại", "Số điện thoại hoặc mật khẩu không chính xác.");
        return;
      }

      await setUser(signedInUser as unknown as UserData);
      onBack();
    } catch (error: unknown) {
      Alert.alert("Đăng nhập thất bại", formatErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.loginScreen}>
      <StatusBar style="light" translucent backgroundColor="transparent" />

      <View style={styles.flex}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.loginScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <LinearGradient
            colors={["#F97316", "#FB923C", "#F8C97C"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.loginHero, { paddingTop: insets.top + 16 }]}
          >
            <View style={styles.loginHeroBlob1} />
            <View style={styles.loginHeroBlob2} />
            <View style={styles.loginHeroBlob3} />

            <TouchableOpacity activeOpacity={0.9} style={styles.loginBackBtn} onPress={onBack}>
              <Feather name="arrow-left" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.loginHeroTitle}>Chào mừng quay lại</Text>
          </LinearGradient>

          <View style={styles.loginCard}>
            <View style={styles.loginCardHeader}>
              <View>
                <Text style={styles.loginCardTitle}>Đăng nhập</Text>
              </View>

              <View style={styles.loginCardBadge}>
                <Ionicons name="sparkles-outline" size={16} color="#F59E0B" />
              </View>
            </View>

            <View style={styles.loginFieldBlock}>
              <Text style={styles.loginFieldLabel}>Số điện thoại</Text>

              <View
                style={[
                  styles.loginInputWrap,
                  phone.length > 0 && !isValidPhone && styles.loginInputWrapError,
                ]}
              >
                <View style={styles.loginPrefixWrap}>
                  <Feather name="smartphone" size={18} color="#F59E0B" />
                </View>

                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Nhập số điện thoại"
                  placeholderTextColor="#9A9AA4"
                  keyboardType="phone-pad"
                  style={styles.loginInput}
                  maxLength={11}
                />
              </View>

              {phone.length > 0 && !isValidPhone ? (
                <Text style={styles.loginErrorText}>Số điện thoại không hợp lệ</Text>
              ) : null}
            </View>

            <View style={styles.loginFieldBlock}>
              <Text style={styles.loginFieldLabel}>Mật khẩu</Text>

              <View style={styles.loginInputWrap}>
                <View style={styles.loginPrefixWrap}>
                  <Feather name="lock" size={18} color="#F59E0B" />
                </View>

                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Nhập mật khẩu"
                  placeholderTextColor="#9A9AA4"
                  secureTextEntry={!showPassword}
                  style={styles.loginInput}
                />

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.loginEyeBtn}
                  onPress={() => setShowPassword((v) => !v)}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color="#7C7C86"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.loginRowBetween}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.loginRememberWrap}
                onPress={() => setRememberLogin((v) => !v)}
              >
                <Ionicons
                  name={rememberLogin ? "checkmark-circle" : "ellipse-outline"}
                  size={20}
                  color={rememberLogin ? "#16A34A" : "#B6B7BF"}
                />
                <Text style={styles.loginRememberText}>Ghi nhớ đăng nhập</Text>
              </TouchableOpacity>

              <TouchableOpacity activeOpacity={0.85}>
                <Text style={styles.loginForgotText}>Quên mật khẩu?</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              activeOpacity={0.92}
              onPress={handleLogin}
              disabled={!canSubmit}
              style={styles.loginSubmitOuter}
            >
              <LinearGradient
                colors={canSubmit ? ["#F97316", "#FB923C"] : ["#D6D6D8", "#C8C8CB"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.loginSubmitBtn}
              >
                <Text style={styles.loginSubmitText}>
                  {submitting ? "Đang đăng nhập..." : "Đăng nhập"}
                </Text>
                {!submitting && <Feather name="arrow-right" size={18} color="#FFFFFF" />}
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.loginDividerRow}>
              <View style={styles.loginDividerLine} />
              <Text style={styles.loginDividerText}>hoặc</Text>
              <View style={styles.loginDividerLine} />
            </View>

            <TouchableOpacity activeOpacity={0.88} style={styles.loginSecondaryBtn}>
              <View style={styles.loginSecondaryIconWrap}>
                <Ionicons name="chatbubble-ellipses-outline" size={18} color="#4B3425" />
              </View>
              <Text style={styles.loginSecondaryBtnText}>Đăng nhập bằng OTP</Text>
            </TouchableOpacity>

            <View style={styles.loginBottomRow}>
              <Text style={styles.loginBottomText}>Chưa có tài khoản?</Text>
              <TouchableOpacity activeOpacity={0.85} onPress={onOpenRegister}>
                <Text style={styles.loginBottomLink}> Tạo tài khoản</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

function RegisterScreen({
  onBack,
  onOpenLogin,
}: {
  onBack: () => void;
  onOpenLogin: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { setUser } = useUser();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const normalizedPhone = useMemo(() => normalizePhone(phone), [phone]);

  const isValidPhone = useMemo(() => {
    return /^0\d{9,10}$/.test(normalizedPhone);
  }, [normalizedPhone]);

  const isValidName = useMemo(() => fullName.trim().length >= 2, [fullName]);

  const passwordsMatch = useMemo(() => {
    return password.length > 0 && confirmPassword.length > 0 && password === confirmPassword;
  }, [password, confirmPassword]);

  const canSubmit =
    isValidName &&
    isValidPhone &&
    password.trim().length >= 6 &&
    passwordsMatch &&
    agreeTerms &&
    !submitting;

  const handleRegister = async () => {
    if (!isValidName || !isValidPhone || password.trim().length < 6 || !passwordsMatch || !agreeTerms) {
      Alert.alert("Thông tin chưa hợp lệ", "Vui lòng kiểm tra họ tên, số điện thoại, mật khẩu và điều khoản.");
      return;
    }

    try {
      setSubmitting(true);
      const createdUser = await signUpWithPhone({
        phoneNumber: normalizedPhone,
        password,
        displayName: fullName.trim(),
      });

      await setUser(createdUser as unknown as UserData);
      Alert.alert(
        "Tạo tài khoản thành công",
        "Tài khoản của bạn đã được lưu vào backend.",
        [{ text: "OK", onPress: onBack }],
      );
    } catch (error: unknown) {
      const rawMessage = formatErrorMessage(error);
      const message = rawMessage.toLowerCase().includes("already")
        ? "Số điện thoại này đã được đăng ký. Vui lòng đăng nhập."
        : rawMessage;
      Alert.alert("Tạo tài khoản thất bại", message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.loginScreen}>
      <StatusBar style="light" translucent backgroundColor="transparent" />

      <View style={styles.flex}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.loginScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <LinearGradient
            colors={["#F97316", "#FB923C", "#F8C97C"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.loginHero, { paddingTop: insets.top + 16 }]}
          >
            <View style={styles.loginHeroBlob1} />
            <View style={styles.loginHeroBlob2} />
            <View style={styles.loginHeroBlob3} />

            <TouchableOpacity activeOpacity={0.9} style={styles.loginBackBtn} onPress={onBack}>
              <Feather name="arrow-left" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.loginHeroTitle}>Bắt đầu cùng bạn</Text>
          </LinearGradient>

          <View style={styles.loginCard}>
            <View style={styles.loginCardHeader}>
              <View>
                <Text style={styles.loginCardTitle}>Tạo tài khoản</Text>
              </View>

              <View style={styles.loginCardBadge}>
                <Ionicons name="sparkles-outline" size={16} color="#F59E0B" />
              </View>
            </View>

            <View style={styles.loginFieldBlock}>
              <Text style={styles.loginFieldLabel}>Họ và tên</Text>

              <View
                style={[
                  styles.loginInputWrap,
                  fullName.length > 0 && !isValidName && styles.loginInputWrapError,
                ]}
              >
                <View style={styles.loginPrefixWrap}>
                  <Feather name="user" size={18} color="#F59E0B" />
                </View>

                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Nhập họ và tên"
                  placeholderTextColor="#9A9AA4"
                  style={styles.loginInput}
                />
              </View>

              {fullName.length > 0 && !isValidName ? (
                <Text style={styles.loginErrorText}>Vui lòng nhập họ tên hợp lệ</Text>
              ) : null}
            </View>

            <View style={styles.loginFieldBlock}>
              <Text style={styles.loginFieldLabel}>Số điện thoại</Text>

              <View
                style={[
                  styles.loginInputWrap,
                  phone.length > 0 && !isValidPhone && styles.loginInputWrapError,
                ]}
              >
                <View style={styles.loginPrefixWrap}>
                  <Feather name="smartphone" size={18} color="#F59E0B" />
                </View>

                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Nhập số điện thoại"
                  placeholderTextColor="#9A9AA4"
                  keyboardType="phone-pad"
                  style={styles.loginInput}
                  maxLength={11}
                />
              </View>

              {phone.length > 0 && !isValidPhone ? (
                <Text style={styles.loginErrorText}>Số điện thoại không hợp lệ</Text>
              ) : null}
            </View>

            <View style={styles.loginFieldBlock}>
              <Text style={styles.loginFieldLabel}>Mật khẩu</Text>

              <View style={styles.loginInputWrap}>
                <View style={styles.loginPrefixWrap}>
                  <Feather name="lock" size={18} color="#F59E0B" />
                </View>

                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Nhập mật khẩu"
                  placeholderTextColor="#9A9AA4"
                  secureTextEntry={!showPassword}
                  style={styles.loginInput}
                />

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.loginEyeBtn}
                  onPress={() => setShowPassword((v) => !v)}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color="#7C7C86"
                  />
                </TouchableOpacity>
              </View>

            </View>

            <View style={styles.loginFieldBlock}>
              <Text style={styles.loginFieldLabel}>Xác nhận mật khẩu</Text>

              <View
                style={[
                  styles.loginInputWrap,
                  confirmPassword.length > 0 && !passwordsMatch && styles.loginInputWrapError,
                ]}
              >
                <View style={styles.loginPrefixWrap}>
                  <Feather name="shield" size={18} color="#F59E0B" />
                </View>

                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Nhập lại mật khẩu"
                  placeholderTextColor="#9A9AA4"
                  secureTextEntry={!showConfirmPassword}
                  style={styles.loginInput}
                />

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.loginEyeBtn}
                  onPress={() => setShowConfirmPassword((v) => !v)}
                >
                  <Ionicons
                    name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color="#7C7C86"
                  />
                </TouchableOpacity>
              </View>

              {confirmPassword.length > 0 && !passwordsMatch ? (
                <Text style={styles.loginErrorText}>Mật khẩu xác nhận không khớp</Text>
              ) : null}
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.registerTermsWrap}
              onPress={() => setAgreeTerms((v) => !v)}
            >
              <Ionicons
                name={agreeTerms ? "checkmark-circle" : "ellipse-outline"}
                size={22}
                color={agreeTerms ? "#16A34A" : "#B6B7BF"}
              />
              <Text style={styles.registerTermsText}>
                Tôi đồng ý với <Text style={styles.registerTermsLink}>Điều khoản sử dụng</Text> và{" "}
                <Text style={styles.registerTermsLink}>Chính sách bảo mật</Text>
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.92}
              onPress={handleRegister}
              disabled={!canSubmit}
              style={styles.loginSubmitOuter}
            >
              <LinearGradient
                colors={canSubmit ? ["#F97316", "#FB923C"] : ["#D6D6D8", "#C8C8CB"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.loginSubmitBtn}
              >
                <Text style={styles.loginSubmitText}>
                  {submitting ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
                </Text>
                {!submitting && <Feather name="arrow-right" size={18} color="#FFFFFF" />}
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.loginDividerRow}>
              <View style={styles.loginDividerLine} />
              <Text style={styles.loginDividerText}>hoặc</Text>
              <View style={styles.loginDividerLine} />
            </View>

            <TouchableOpacity activeOpacity={0.88} style={styles.loginSecondaryBtn}>
              <View style={styles.loginSecondaryIconWrap}>
                <Ionicons name="chatbubble-ellipses-outline" size={18} color="#4B3425" />
              </View>
              <Text style={styles.loginSecondaryBtnText}>Đăng ký bằng OTP</Text>
            </TouchableOpacity>

            <View style={styles.loginBottomRow}>
              <Text style={styles.loginBottomText}>Đã có tài khoản?</Text>
              <TouchableOpacity activeOpacity={0.85} onPress={onOpenLogin}>
                <Text style={styles.loginBottomLink}> Đăng nhập</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

function ActivityScreen() {
  return (
    <ScrollView
      contentContainerStyle={[styles.scrollContent, styles.tabScreenContent]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.screenTitle}>Lịch của tôi</Text>

      <Text style={styles.blockTitle}>Sắp tới</Text>
      {upcomingBookings.map((item) => (
        <View key={item.id} style={styles.listCard}>
          <Text style={styles.listMain}>{item.service}</Text>
          <Text style={styles.listSub}>{item.date}</Text>
          <Text style={styles.listSub}>{item.address}</Text>
        </View>
      ))}

      <Text style={styles.blockTitle}>Đã hoàn thành</Text>
      {historyBookings.map((item) => (
        <View key={item.id} style={styles.listCard}>
          <Text style={styles.listMain}>{item.service}</Text>
          <Text style={styles.listSub}>{item.date}</Text>
          <Text style={styles.doneStatus}>{item.status}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

function CommunityScreen() {
  return (
    <ScrollView
      contentContainerStyle={[styles.scrollContent, styles.tabScreenContent]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.screenTitle}>Cộng đồng</Text>
      <View style={styles.listCard}>
        <Text style={styles.listMain}>Mẹo dọn nhà nhanh trong 15 phút</Text>
        <Text style={styles.listSub}>Cập nhật 2 giờ trước</Text>
      </View>
      <View style={styles.listCard}>
        <Text style={styles.listMain}>Bí quyết giữ nhà bếp luôn thơm mát</Text>
        <Text style={styles.listSub}>Cập nhật hôm nay</Text>
      </View>
    </ScrollView>
  );
}

function AccountScreen() {
  return (
    <ScrollView
      contentContainerStyle={[styles.scrollContent, styles.tabScreenContent]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>TN</Text>
        </View>
        <View>
          <Text style={styles.profileName}>Tasknow User</Text>
          <Text style={styles.profilePhone}>+84 9xx xxx xxx</Text>
        </View>
      </View>

      <View style={styles.menuCard}>
        <Text style={styles.menuItem}>🎁 Ưu đãi của tôi</Text>
        <Text style={styles.menuItem}>💳 Phương thức thanh toán</Text>
        <Text style={styles.menuItem}>📍 Địa chỉ đã lưu</Text>
        <Text style={styles.menuItem}>💬 Hỗ trợ khách hàng</Text>
      </View>

      <Pressable style={styles.secondaryButton}>
        <Text style={styles.secondaryButtonText}>Đăng xuất</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loaderSafeArea: { flex: 1, backgroundColor: "#FFF8EF" },
  loaderWrap: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  loaderText: { color: "#7C2D12", fontSize: 14, fontWeight: "600" },

  onboardingSafeArea: { flex: 1, backgroundColor: "#FFFFFF" },
  topStrip: { height: 16, backgroundColor: "#FFF3E5" },
  onboardingScroll: { flexGrow: 1 },
  slidePage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 26,
    paddingBottom: 24,
    gap: 16,
  },
  illustrationWrap: {
    width: 220,
    height: 220,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  illustrationCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#FFF6ED",
    position: "absolute",
  },
  illustrationEmoji: { fontSize: 92 },
  slideTitle: { fontSize: 42, fontWeight: "700", color: "#1F2937" },
  slideDescription: {
    fontSize: 17,
    lineHeight: 25,
    color: "#6B7280",
    textAlign: "center",
    maxWidth: 315,
  },
  onboardingFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  skipText: { fontSize: 28, fontWeight: "700", color: "#374151" },
  dotsRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  dotActive: { width: 22, backgroundColor: "#F59E0B" },
  dotInactive: { backgroundColor: "#F8D9B8" },
  nextButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#22C55E",
    alignItems: "center",
    justifyContent: "center",
  },
  nextButtonText: { color: "#FFFFFF", fontSize: 36, lineHeight: 36, fontWeight: "700" },

  screen: {
    flex: 1,
    backgroundColor: "#F6F7FB",
  },
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  root: { flex: 1 },
  content: { flex: 1 },
  scrollContent: {
    paddingBottom: 120,
  },
  tabScreenContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },

  headerWrap: {
    position: "relative",
    overflow: "hidden",
    paddingHorizontal: 18,
    paddingBottom: 28,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  headerBlob1: {
    position: "absolute",
    top: -20,
    right: -30,
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  headerBlob2: {
    position: "absolute",
    bottom: -40,
    left: -20,
    width: 130,
    height: 130,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  headerBlob3: {
    position: "absolute",
    top: 40,
    left: width * 0.45,
    width: 90,
    height: 90,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.08)",
    transform: [{ rotate: "-20deg" }],
  },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 54,
  },
  headerHello: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  chatBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.20)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
    marginTop: 2,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
      },
      android: {
        elevation: 2,
      },
    }),
  },
  authOuter: {
    marginTop: 20,
    alignSelf: "center",
    width: "100%",
  },
  authInner: {
    minHeight: 50,
    borderRadius: 999,
    backgroundColor: "#FFF9F2",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.72)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#C2410C",
        shadowOpacity: 0.12,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 8 },
      },
      android: {
        elevation: 4,
      },
    }),
  },
  authText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#16A34A",
  },
  bannerWrap: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  bannerImage: {
    height: 148,
    borderRadius: 22,
    overflow: "hidden",
  },
  bannerOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 14,
  },
  bannerGlass: {
    width: 160,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },
  bannerLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "rgba(255,255,255,0.88)",
    marginBottom: 4,
  },
  bannerTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  sectionCard: {
    marginTop: 16,
    marginHorizontal: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
    ...(cardShadow ?? {}),
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1F2937",
  },
  sectionLink: {
    fontSize: 15,
    fontWeight: "800",
    color: "#22C55E",
  },
  servicesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  serviceCard: {
    width: "23%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 12,
    paddingHorizontal: 6,
    marginBottom: 2,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.035,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 3 },
      },
      android: {
        elevation: 1,
      },
    }),
  },
  serviceIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#FFF3E6",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    marginBottom: 10,
  },
  serviceTitle: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "600",
    color: "#374151",
    textAlign: "center",
    minHeight: 34,
  },
  rewardsWrap: {
    marginTop: 16,
    marginHorizontal: 0,
  },
  rewardsHeaderRow: {
    paddingHorizontal: 16,
  },
  arrowOnlyBtn: {
    paddingRight: 0,
    paddingVertical: 4,
  },
  rewardsScrollContent: {
    paddingHorizontal: 16,
    paddingRight: 2,
  },
  rewardCard: {
    width: 165,
    height: 208,
    borderRadius: 22,
    overflow: "hidden",
    marginRight: 14,
    backgroundColor: "#FFFFFF",
    ...(cardShadow ?? {}),
  },
  rewardImage: {
    flex: 1,
    justifyContent: "flex-end",
  },
  rewardImageStyle: {
    borderRadius: 22,
  },
  rewardOverlay: {
    flex: 1,
    justifyContent: "space-between",
    padding: 12,
  },
  rewardChip: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.20)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },
  rewardChipText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  rewardTextWrap: {
    marginTop: "auto",
  },
  rewardTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  rewardSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: "rgba(255,255,255,0.92)",
  },

  flex: {
    flex: 1,
  },
  loginScreen: {
    flex: 1,
    backgroundColor: "#F8F2E7",
  },
  loginScrollContent: {
    paddingBottom: 36,
  },
  loginHero: {
    position: "relative",
    overflow: "hidden",
    minHeight: 228,
    paddingHorizontal: 18,
    paddingBottom: 34,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
  },
  loginHeroBlob1: {
    position: "absolute",
    top: -22,
    right: -34,
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  loginHeroBlob2: {
    position: "absolute",
    bottom: -26,
    left: -24,
    width: 140,
    height: 140,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  loginHeroBlob3: {
    position: "absolute",
    top: 34,
    left: width * 0.55,
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.08)",
    transform: [{ rotate: "-18deg" }],
  },
  loginBackBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    marginBottom: 22,
  },
  loginHeroTitle: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 0,
  },
  loginCard: {
    marginTop: -26,
    marginHorizontal: 16,
    borderRadius: 30,
    backgroundColor: "#FFFDF8",
    borderWidth: 1,
    borderColor: "#F1E6D4",
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: "#B78A54",
        shadowOpacity: 0.1,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 10 },
      },
      android: {
        elevation: 5,
      },
    }),
  },
  loginCardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  loginCardTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1F2937",
    marginBottom: 4,
  },
  loginCardBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF5E8",
    borderWidth: 1,
    borderColor: "#F4E5CB",
  },
  loginFieldBlock: {
    marginBottom: 14,
  },
  loginFieldLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4B3425",
    marginBottom: 8,
  },
  loginInputWrap: {
    minHeight: 58,
    borderRadius: 18,
    backgroundColor: "#FFF8EF",
    borderWidth: 1,
    borderColor: "#F2E6D2",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },
  loginInputWrapError: {
    borderColor: "#F87171",
  },
  loginPrefixWrap: {
    width: 28,
    alignItems: "flex-start",
    justifyContent: "center",
    marginRight: 8,
  },
  loginInput: {
    flex: 1,
    height: 56,
    fontSize: 15,
    fontWeight: "600",
    color: "#1F2937",
  },
  loginEyeBtn: {
    paddingLeft: 8,
    paddingVertical: 6,
  },
  loginErrorText: {
    marginTop: 7,
    fontSize: 12,
    color: "#DC2626",
  },
  registerTermsWrap: {
    marginTop: 2,
    marginBottom: 18,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  registerTermsText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13,
    lineHeight: 20,
    color: "#6B7280",
    fontWeight: "600",
  },
  registerTermsLink: {
    color: "#16A34A",
    fontWeight: "800",
  },
  loginRowBetween: {
    marginTop: 2,
    marginBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  loginRememberWrap: {
    flexDirection: "row",
    alignItems: "center",
  },
  loginRememberText: {
    marginLeft: 8,
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  loginForgotText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#16A34A",
  },
  loginSubmitOuter: {
    marginBottom: 18,
  },
  loginSubmitBtn: {
    height: 58,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  loginSubmitText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
    marginRight: 8,
  },
  loginDividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },
  loginDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#EFE2CF",
  },
  loginDividerText: {
    marginHorizontal: 12,
    fontSize: 13,
    fontWeight: "700",
    color: "#A08A72",
  },
  loginSecondaryBtn: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F1E6D4",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  loginSecondaryIconWrap: {
    width: 26,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  loginSecondaryBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#374151",
  },
  loginBottomRow: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  loginBottomText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#7B6A58",
  },
  loginBottomLink: {
    fontSize: 14,
    fontWeight: "800",
    color: "#16A34A",
  },

  screenTitle: { fontSize: 22, fontWeight: "700", color: "#7C2D12", marginTop: 4 },
  blockTitle: { fontSize: 16, fontWeight: "700", color: "#9A3412", marginTop: 4 },
  listCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 13,
    gap: 3,
  },
  listMain: { fontWeight: "700", color: "#7C2D12", fontSize: 15 },
  listSub: { color: "#A38155", fontSize: 13 },
  doneStatus: { color: "#C2410C", fontWeight: "600", marginTop: 4, fontSize: 13 },

  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#FFE7BF",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontWeight: "700", color: "#D97706", fontSize: 18 },
  profileName: { fontWeight: "700", fontSize: 17, color: "#7C2D12" },
  profilePhone: { color: "#A38155", marginTop: 3 },
  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  menuItem: {
    fontSize: 15,
    color: "#7C2D12",
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E6ECF5",
  },
  secondaryButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E4EAF3",
  },
  secondaryButtonText: { color: "#C2410C", fontWeight: "700" },

});
