import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { ComponentProps } from "react";

export type TaskNowServiceItem = {
  id: string;
  title: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
};

/** Danh mục dịch vụ TaskNow — dùng chung trang chủ & màn khám phá. */
export const TASKNOW_SERVICES: TaskNowServiceItem[] = [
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

/** Tối đa số ô dịch vụ hiển thị trên trang chủ (lưới 4×2). */
export const TASKNOW_HOME_MAX_SLOTS = 8;

/** Mặc định khi chưa có cấu hình hoặc danh sách rỗng. */
export const TASKNOW_HOME_DEFAULT_IDS = TASKNOW_SERVICES.slice(0, TASKNOW_HOME_MAX_SLOTS).map((s) => s.id);

/** Nhóm dịch vụ cho màn «Khám phá» — phần «Dịch vụ khác». */
export const TASKNOW_SERVICE_GROUPS: { title: string; serviceIds: string[] }[] = [
  { title: "Sửa chữa & lắp đặt", serviceIds: ["1", "2", "3", "4"] },
  { title: "Vệ sinh & di chuyển", serviceIds: ["5", "6"] },
  { title: "Ngoài trời & công nghệ", serviceIds: ["7", "8"] },
  { title: "Hỗ trợ & doanh nghiệp", serviceIds: ["9", "10", "11"] },
];

export function tasknowServiceById(id: string): TaskNowServiceItem | undefined {
  return TASKNOW_SERVICES.find((s) => s.id === id);
}
