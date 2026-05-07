export type ServiceItem = {
  id: string;
  title: string;
  icon: string;
  priceFrom: string;
  duration: string;
};

export type AddressItem = {
  id: string;
  label: string;
  detail: string;
  lat?: number;
  lng?: number;
  isDefault?: boolean;
  contactName?: string;
  phone?: string;
  note?: string;
};

export type TimeSlot = {
  id: string;
  label: string;
  available: boolean;
};

export type WorkerItem = {
  id: string;
  name: string;
  rating: number;
  jobs: number;
  distance: string;
  eta: string;
  price: string;
  skills: string[];
};

export type JobPostStatus = "pending" | "accepted" | "completed";

export type JobPostItem = {
  id: string;
  title: string;
  addressLabel: string;
  addressDetail: string;
  schedule: string;
  contactLine: string;
  status: JobPostStatus;
};

export const services: ServiceItem[] = [
  {
    id: "1",
    title: "Sửa điện nước",
    icon: "construct-outline",
    priceFrom: "Từ 149.000đ",
    duration: "45 - 90 phút",
  },
  {
    id: "2",
    title: "Điện lạnh",
    icon: "snow-outline",
    priceFrom: "Từ 199.000đ",
    duration: "60 - 120 phút",
  },
  {
    id: "3",
    title: "Lắp đặt nội thất",
    icon: "bed-outline",
    priceFrom: "Từ 249.000đ",
    duration: "90 - 180 phút",
  },
  {
    id: "4",
    title: "Vệ sinh nhà cửa",
    icon: "sparkles-outline",
    priceFrom: "Từ 179.000đ",
    duration: "2 - 4 giờ",
  },
];

export const addresses: AddressItem[] = [
  {
    id: "1",
    label: "Nhà riêng",
    detail: "12 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội",
    lat: 21.0288,
    lng: 105.8502,
    isDefault: true,
    contactName: "Nguyễn Minh Anh",
    phone: "0912345678",
  },
  {
    id: "2",
    label: "Văn phòng",
    detail: "96 Nguyễn Tuân, Thanh Xuân, Hà Nội",
    lat: 21.0037,
    lng: 105.8089,
  },
];

export const dates = ["Hôm nay", "Ngày mai", "Thứ 6", "Thứ 7", "Chủ nhật"];

export const timeSlots: TimeSlot[] = [
  { id: "1", label: "08:00 - 09:00", available: true },
  { id: "2", label: "09:00 - 10:00", available: true },
  { id: "3", label: "10:00 - 11:00", available: false },
  { id: "4", label: "13:00 - 14:00", available: true },
  { id: "5", label: "15:00 - 16:00", available: true },
  { id: "6", label: "18:00 - 19:00", available: true },
];

export const workers: WorkerItem[] = [
  {
    id: "1",
    name: "Nguyễn Minh Tâm",
    rating: 4.9,
    jobs: 238,
    distance: "1.8 km",
    eta: "Đến trong 20 phút",
    price: "189.000đ",
    skills: ["Điện dân dụng", "Sửa nhanh", "Uy tín"],
  },
  {
    id: "2",
    name: "Trần Văn Khôi",
    rating: 4.8,
    jobs: 181,
    distance: "2.5 km",
    eta: "Đến trong 30 phút",
    price: "169.000đ",
    skills: ["Giá tốt", "Làm tối", "Bảo trì"],
  },
  {
    id: "3",
    name: "Phạm Quốc Nam",
    rating: 4.7,
    jobs: 142,
    distance: "3.1 km",
    eta: "Đến trong 35 phút",
    price: "159.000đ",
    skills: ["Lắp đặt", "Đúng giờ", "Thái độ tốt"],
  },
];

export const jobPosts: JobPostItem[] = [
  {
    id: "job-001",
    title: "Sửa điện nước",
    addressLabel: "Nhà riêng",
    addressDetail: "12 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội",
    schedule: "16/04/2026 · 06:00",
    contactLine: "Nguyễn Minh Anh - 0912345678",
    status: "pending",
  },
  {
    id: "job-002",
    title: "Điện lạnh",
    addressLabel: "Văn phòng",
    addressDetail: "96 Nguyễn Tuân, Thanh Xuân, Hà Nội",
    schedule: "12/04/2026 · 14:30",
    contactLine: "Lê Hoàng Nam - 0988666888",
    status: "accepted",
  },
  {
    id: "job-003",
    title: "Lắp đặt nội thất",
    addressLabel: "Chung cư",
    addressDetail: "Tòa S2.08, Vinhomes Ocean Park, Gia Lâm, Hà Nội",
    schedule: "02/04/2026 · 09:15",
    contactLine: "Phạm Thu Trang - 0901122334",
    status: "completed",
  },
];
