import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { useMarketplace } from "../../contexts/MarketplaceContext";
import { useUser } from "../../contexts/UserContext";
import { addresses, type AddressItem } from "../../data/bookingMock";
import { BookingStackParamList } from "../../navigation/BookingStack";
import { bookingShadow, bookingTheme } from "../../theme/bookingTheme";

type Props = NativeStackScreenProps<BookingStackParamList, "AddressSelect">;

const hourOptions = ["05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18"];
const minuteOptions = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];
const dayOptions = Array.from({ length: 31 }, (_, index) => String(index + 1).padStart(2, "0"));
const monthOptions = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, "0"));
const yearOptions = ["2026", "2027", "2028"];
const WHEEL_ITEM_HEIGHT = 38;
const WHEEL_GAP = 8;
const WHEEL_STEP = WHEEL_ITEM_HEIGHT + WHEEL_GAP;
const WHEEL_PADDING_VERTICAL = 66;

export function AddressSelectScreen({ navigation, route }: Props) {
  const selectedService = route.params?.selectedService;
  const { createJobPost } = useMarketplace();
  const { user } = useUser();
  const dayScrollRef = useRef<ScrollView | null>(null);
  const monthScrollRef = useRef<ScrollView | null>(null);
  const yearScrollRef = useRef<ScrollView | null>(null);
  const hourScrollRef = useRef<ScrollView | null>(null);
  const minuteScrollRef = useRef<ScrollView | null>(null);
  const handledAddressIdRef = useRef<string | null>(null);
  const [addressList, setAddressList] = useState<AddressItem[]>(addresses);
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id ?? "");
  const [selectedDay, setSelectedDay] = useState("16");
  const [selectedMonth, setSelectedMonth] = useState("04");
  const [selectedYear, setSelectedYear] = useState("2026");
  const [tempDay, setTempDay] = useState("16");
  const [tempMonth, setTempMonth] = useState("04");
  const [tempYear, setTempYear] = useState("2026");
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
  const [selectedHour, setSelectedHour] = useState("06");
  const [selectedMinute, setSelectedMinute] = useState("00");
  const [tempHour, setTempHour] = useState("06");
  const [tempMinute, setTempMinute] = useState("00");
  const [isTimePickerVisible, setIsTimePickerVisible] = useState(false);
  const [extraRequest, setExtraRequest] = useState("");
  const selectedAddress = useMemo(
    () => addressList.find((item) => item.id === selectedAddressId),
    [addressList, selectedAddressId]
  );
  const canContinue =
    selectedAddressId.length > 0 &&
    selectedDay.length > 0 &&
    selectedMonth.length > 0 &&
    selectedYear.length > 0 &&
    selectedHour.length > 0 &&
    selectedMinute.length > 0;

  const openDatePicker = () => {
    setTempDay(selectedDay);
    setTempMonth(selectedMonth);
    setTempYear(selectedYear);
    setIsDatePickerVisible(true);
    setTimeout(() => {
      dayScrollRef.current?.scrollTo({
        y: Math.max(dayOptions.indexOf(selectedDay), 0) * WHEEL_STEP,
        animated: false,
      });
      monthScrollRef.current?.scrollTo({
        y: Math.max(monthOptions.indexOf(selectedMonth), 0) * WHEEL_STEP,
        animated: false,
      });
      yearScrollRef.current?.scrollTo({
        y: Math.max(yearOptions.indexOf(selectedYear), 0) * WHEEL_STEP,
        animated: false,
      });
    }, 0);
  };

  const confirmDatePicker = () => {
    setSelectedDay(tempDay);
    setSelectedMonth(tempMonth);
    setSelectedYear(tempYear);
    setIsDatePickerVisible(false);
  };

  const openTimePicker = () => {
    setTempHour(selectedHour);
    setTempMinute(selectedMinute);
    setIsTimePickerVisible(true);
    setTimeout(() => {
      const hourIndex = Math.max(hourOptions.indexOf(selectedHour), 0);
      const minuteIndex = Math.max(minuteOptions.indexOf(selectedMinute), 0);
      hourScrollRef.current?.scrollTo({ y: hourIndex * WHEEL_STEP, animated: false });
      minuteScrollRef.current?.scrollTo({ y: minuteIndex * WHEEL_STEP, animated: false });
    }, 0);
  };

  const confirmTimePicker = () => {
    setSelectedHour(tempHour);
    setSelectedMinute(tempMinute);
    setIsTimePickerVisible(false);
  };

  const bindWheelScroll =
    (options: string[], onChange: (value: string) => void) =>
    (event: { nativeEvent: { contentOffset: { y: number } } }) => {
      const rawIndex = Math.round(event.nativeEvent.contentOffset.y / WHEEL_STEP);
      const nextIndex = Math.min(Math.max(rawIndex, 0), options.length - 1);
      onChange(options[nextIndex]);
    };

  useEffect(() => {
    const newAddress = route.params?.newAddress;

    if (!newAddress || handledAddressIdRef.current === newAddress.id) {
      return;
    }

    handledAddressIdRef.current = newAddress.id;
    setAddressList((current) => {
      if (current.some((item) => item.id === newAddress.id)) {
        return current;
      }

      return [...current, newAddress];
    });
    setSelectedAddressId(newAddress.id);
  }, [route.params?.newAddress]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={22} color={bookingTheme.colors.text} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Địa chỉ và thời gian</Text>
          </View>
        </View>

        {selectedService ? (
          <View style={styles.selectedServiceCard}>
            <Text style={styles.selectedServiceLabel}>Dịch vụ đã chọn</Text>
            <Text style={styles.selectedServiceTitle}>{selectedService.title}</Text>
          </View>
        ) : null}

        <Text style={styles.blockTitle}>Địa chỉ đã lưu</Text>

        {addressList.map((item) => (
          <Pressable
            key={item.id}
            style={[styles.addressCard, selectedAddressId === item.id && styles.addressCardActive]}
            onPress={() => setSelectedAddressId(item.id)}
          >
            <View style={styles.addressRow}>
              <View
                style={[
                  styles.radioOuter,
                  selectedAddressId === item.id && styles.radioOuterActive,
                ]}
              >
                {selectedAddressId === item.id ? <View style={styles.radioInner} /> : null}
              </View>

              <View style={{ flex: 1 }}>
                <View style={styles.labelRow}>
                  <Text style={styles.addressLabel}>{item.label}</Text>
                  {item.isDefault ? (
                    <View style={styles.defaultBadge}>
                      <Text style={styles.defaultBadgeText}>Mặc định</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.addressDetail}>
                  {[item.contactName, item.detail, item.phone].filter(Boolean).join(" - ")}
                </Text>
              </View>
            </View>
          </Pressable>
        ))}

        <Pressable style={styles.addAddressBtn} onPress={() => navigation.navigate("AddAddress")}>
          <Ionicons name="add" size={18} color={bookingTheme.colors.success} />
          <Text style={styles.addAddressText}>Thêm địa chỉ mới</Text>
        </Pressable>

        <View style={[styles.optionCard, styles.timePickerCard, { marginTop: 22 }]}>
          <Pressable style={styles.timePickerField} onPress={openDatePicker}>
            <Text style={styles.timePickerTitle}>Chọn ngày</Text>

            <View style={styles.dateValueWrap}>
              <Text style={styles.timeValueText}>{selectedDay}</Text>
              <View style={styles.timeDivider} />
              <Text style={styles.timeValueText}>{selectedMonth}</Text>
              <View style={styles.timeDivider} />
              <Text style={styles.timeValueText}>{selectedYear}</Text>
            </View>
          </Pressable>
        </View>

        <View style={[styles.optionCard, styles.timePickerCard, { marginTop: 16 }]}>
          <Pressable style={styles.timePickerField} onPress={openTimePicker}>
            <Text style={styles.timePickerTitle}>Chọn giờ làm</Text>

            <View style={styles.timeValueWrap}>
              <Text style={styles.timeValueText}>{selectedHour}</Text>
              <View style={styles.timeDivider} />
              <Text style={styles.timeValueText}>{selectedMinute}</Text>
            </View>
          </Pressable>
        </View>

        <View style={[styles.optionCard, { marginTop: 16 }]}>
          <Text style={styles.cardTitle}>Yêu cầu thêm</Text>
          <TextInput
            value={extraRequest}
            onChangeText={setExtraRequest}
            placeholder="Ví dụ: gọi trước khi đến, mang theo thang, làm sau 18h..."
            placeholderTextColor="#9CA3AF"
            multiline
            style={[styles.input, styles.textArea, styles.textAreaNoTopMargin]}
          />
        </View>

        <Pressable
          style={[styles.primaryBtn, !canContinue && styles.primaryBtnDisabled]}
          disabled={!canContinue}
          onPress={async () => {
            await createJobPost({
              serviceTitle: selectedService?.title ?? "Công việc mới",
              customerName: user?.displayName?.trim() || selectedAddress?.contactName || "Khách hàng",
              customerPhone: user?.phoneNumber?.trim() || selectedAddress?.phone || "Chưa cập nhật",
              addressLabel: selectedAddress?.label ?? "Địa chỉ đã chọn",
              addressDetail: selectedAddress?.detail ?? "",
              lat: selectedAddress?.lat,
              lng: selectedAddress?.lng,
              schedule: `${selectedDay}/${selectedMonth}/${selectedYear} · ${selectedHour}:${selectedMinute}`,
              note: extraRequest.trim(),
            });

            const rootTabNavigation = navigation.getParent()?.getParent() as any;
            if (rootTabNavigation?.navigate) {
              Alert.alert("Đăng tin thành công", "Tin đã được gửi tới thợ gần khu vực của bạn.");
              rootTabNavigation.navigate("Activity");
              return;
            }

            navigation.navigate("BookingSuccess");
          }}
        >
          <Text style={styles.primaryBtnText}>Đăng công việc</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </Pressable>
      </ScrollView>

      <Modal
        visible={isDatePickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsDatePickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={() => setIsDatePickerVisible(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Chọn ngày làm</Text>

            <View style={styles.wheelWrap}>
              <View pointerEvents="none" style={styles.wheelHighlight} />
              <ScrollView
                ref={dayScrollRef}
                style={styles.wheelColumn}
                contentContainerStyle={styles.wheelColumnContent}
                showsVerticalScrollIndicator={false}
                snapToInterval={WHEEL_STEP}
                decelerationRate="fast"
                contentInsetAdjustmentBehavior="never"
                onMomentumScrollEnd={bindWheelScroll(dayOptions, setTempDay)}
              >
                {dayOptions.map((day) => (
                  <View key={day} style={styles.wheelItem}>
                    <Text style={[styles.wheelItemText, tempDay === day && styles.wheelItemTextActive]}>
                      {day}
                    </Text>
                  </View>
                ))}
              </ScrollView>

              <ScrollView
                ref={monthScrollRef}
                style={styles.wheelColumn}
                contentContainerStyle={styles.wheelColumnContent}
                showsVerticalScrollIndicator={false}
                snapToInterval={WHEEL_STEP}
                decelerationRate="fast"
                contentInsetAdjustmentBehavior="never"
                onMomentumScrollEnd={bindWheelScroll(monthOptions, setTempMonth)}
              >
                {monthOptions.map((month) => (
                  <View key={month} style={styles.wheelItem}>
                    <Text style={[styles.wheelItemText, tempMonth === month && styles.wheelItemTextActive]}>
                      {month}
                    </Text>
                  </View>
                ))}
              </ScrollView>

              <ScrollView
                ref={yearScrollRef}
                style={styles.wheelColumn}
                contentContainerStyle={styles.wheelColumnContent}
                showsVerticalScrollIndicator={false}
                snapToInterval={WHEEL_STEP}
                decelerationRate="fast"
                contentInsetAdjustmentBehavior="never"
                onMomentumScrollEnd={bindWheelScroll(yearOptions, setTempYear)}
              >
                {yearOptions.map((year) => (
                  <View key={year} style={styles.wheelItem}>
                    <Text style={[styles.wheelItemText, tempYear === year && styles.wheelItemTextActive]}>
                      {year}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            </View>

            <Pressable style={styles.modalConfirmBtn} onPress={confirmDatePicker}>
              <Text style={styles.modalConfirmText}>OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={isTimePickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsTimePickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={() => setIsTimePickerVisible(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Chọn giờ làm</Text>

            <View style={styles.wheelWrap}>
              <View pointerEvents="none" style={styles.wheelHighlight} />
              <ScrollView
                ref={hourScrollRef}
                style={styles.wheelColumn}
                contentContainerStyle={styles.wheelColumnContent}
                showsVerticalScrollIndicator={false}
                snapToInterval={WHEEL_STEP}
                decelerationRate="fast"
                contentInsetAdjustmentBehavior="never"
                onMomentumScrollEnd={bindWheelScroll(hourOptions, setTempHour)}
              >
                {hourOptions.map((hour) => {
                  const isActive = tempHour === hour;
                  return (
                    <View key={hour} style={styles.wheelItem}>
                      <Text style={[styles.wheelItemText, isActive && styles.wheelItemTextActive]}>
                        {hour}
                      </Text>
                    </View>
                  );
                })}
              </ScrollView>

              <ScrollView
                ref={minuteScrollRef}
                style={styles.wheelColumn}
                contentContainerStyle={styles.wheelColumnContent}
                showsVerticalScrollIndicator={false}
                snapToInterval={WHEEL_STEP}
                decelerationRate="fast"
                contentInsetAdjustmentBehavior="never"
                onMomentumScrollEnd={bindWheelScroll(minuteOptions, setTempMinute)}
              >
                {minuteOptions.map((minute) => {
                  const isActive = tempMinute === minute;
                  return (
                    <View key={minute} style={styles.wheelItem}>
                      <Text style={[styles.wheelItemText, isActive && styles.wheelItemTextActive]}>
                        {minute}
                      </Text>
                    </View>
                  );
                })}
              </ScrollView>
            </View>

            <Pressable style={styles.modalConfirmBtn} onPress={confirmTimePicker}>
              <Text style={styles.modalConfirmText}>OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: bookingTheme.colors.background },
  scrollView: {
    flex: 1,
    backgroundColor: bookingTheme.colors.background,
  },
  content: {
    flexGrow: 1,
    padding: bookingTheme.spacing.lg,
    paddingBottom: 120,
    backgroundColor: bookingTheme.colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 18,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: bookingTheme.colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: bookingTheme.colors.text,
  },
  blockTitle: {
    marginTop: 22,
    marginBottom: 12,
    fontSize: 18,
    fontWeight: "800",
    color: bookingTheme.colors.text,
  },
  selectedServiceCard: {
    backgroundColor: bookingTheme.colors.surface,
    borderRadius: bookingTheme.radius.lg,
    paddingHorizontal: 16,
    paddingVertical: 14,
    ...bookingShadow,
  },
  selectedServiceLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: bookingTheme.colors.textSecondary,
    marginBottom: 4,
  },
  selectedServiceTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: bookingTheme.colors.text,
  },
  addressCard: {
    backgroundColor: bookingTheme.colors.surface,
    borderRadius: bookingTheme.radius.lg,
    padding: bookingTheme.spacing.md,
    marginBottom: 12,
    ...bookingShadow,
  },
  addressCardActive: {
    borderWidth: 1.5,
    borderColor: bookingTheme.colors.success,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: bookingTheme.colors.success,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  radioOuterActive: {
    borderColor: bookingTheme.colors.success,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: bookingTheme.colors.success,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  addressLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: bookingTheme.colors.text,
  },
  defaultBadge: {
    backgroundColor: bookingTheme.colors.mutedGreen,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: bookingTheme.radius.pill,
  },
  defaultBadgeText: {
    color: bookingTheme.colors.success,
    fontSize: 12,
    fontWeight: "800",
  },
  addressDetail: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: bookingTheme.colors.textSecondary,
  },
  addAddressBtn: {
    marginTop: 8,
    borderRadius: bookingTheme.radius.pill,
    borderWidth: 1.5,
    borderColor: bookingTheme.colors.success,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  addAddressText: {
    color: bookingTheme.colors.success,
    fontWeight: "800",
    fontSize: 14,
  },
  optionCard: {
    backgroundColor: bookingTheme.colors.surface,
    borderRadius: bookingTheme.radius.lg,
    padding: bookingTheme.spacing.md,
    ...bookingShadow,
  },
  timePickerCard: {
    paddingVertical: 14,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: bookingTheme.colors.text,
    marginBottom: 12,
  },
  timePickerField: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  timePickerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: "800",
    color: bookingTheme.colors.text,
  },
  timeValueWrap: {
    minWidth: 116,
    height: 48,
    borderRadius: bookingTheme.radius.md,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: bookingTheme.colors.border,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dateValueWrap: {
    minWidth: 168,
    height: 48,
    borderRadius: bookingTheme.radius.md,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: bookingTheme.colors.border,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  timeValueText: {
    fontSize: 22,
    fontWeight: "800",
    color: bookingTheme.colors.text,
  },
  timeDivider: {
    width: 1,
    alignSelf: "stretch",
    backgroundColor: bookingTheme.colors.border,
    marginHorizontal: 12,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.28)",
  },
  modalBackdrop: {
    flex: 1,
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 22,
  },
  modalHandle: {
    alignSelf: "center",
    width: 56,
    height: 5,
    borderRadius: 999,
    backgroundColor: "#D1D5DB",
    marginBottom: 18,
  },
  modalTitle: {
    textAlign: "center",
    fontSize: 18,
    fontWeight: "800",
    color: bookingTheme.colors.text,
    marginBottom: 18,
  },
  wheelWrap: {
    position: "relative",
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#F8F8FC",
    borderRadius: 22,
    padding: 14,
    maxHeight: 228,
  },
  wheelHighlight: {
    position: "absolute",
    left: 14,
    right: 14,
    top: WHEEL_PADDING_VERTICAL + 14,
    height: WHEEL_ITEM_HEIGHT,
    borderRadius: 14,
    backgroundColor: "#EEF2FF",
  },
  wheelColumn: {
    flex: 1,
    maxHeight: 200,
  },
  wheelColumnContent: {
    gap: 8,
    paddingVertical: WHEEL_PADDING_VERTICAL,
  },
  wheelItem: {
    minHeight: 38,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  wheelItemText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#A1A1AA",
  },
  wheelItemTextActive: {
    color: bookingTheme.colors.text,
    fontWeight: "800",
  },
  modalConfirmBtn: {
    marginTop: 16,
    minHeight: 50,
    borderRadius: bookingTheme.radius.pill,
    backgroundColor: bookingTheme.colors.success,
    alignItems: "center",
    justifyContent: "center",
  },
  modalConfirmText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  fieldLabel: {
    marginTop: 12,
    marginBottom: 8,
    fontSize: 13,
    fontWeight: "700",
    color: bookingTheme.colors.text,
  },
  input: {
    minHeight: 50,
    borderRadius: bookingTheme.radius.md,
    borderWidth: 1,
    borderColor: bookingTheme.colors.border,
    backgroundColor: "#FAFBFF",
    paddingHorizontal: 14,
    fontSize: 14,
    color: bookingTheme.colors.text,
  },
  textArea: {
    minHeight: 88,
    paddingTop: 12,
    textAlignVertical: "top",
  },
  textAreaNoTopMargin: {
    marginTop: 0,
  },
  primaryBtn: {
    marginTop: 22,
    backgroundColor: bookingTheme.colors.success,
    borderRadius: bookingTheme.radius.pill,
    paddingVertical: 16,
    paddingHorizontal: 20,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    ...bookingShadow,
  },
  primaryBtnDisabled: {
    opacity: 0.5,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
});
