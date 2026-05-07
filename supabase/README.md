# Supabase Backend Setup (Tasknow)

Migration chính: `supabase/migrations/001_init_tasknow_backend.sql`

## 1) Cài Supabase CLI

- macOS (Homebrew): `brew install supabase/tap/supabase`
- hoặc xem hướng dẫn chính thức: [Supabase CLI](https://supabase.com/docs/guides/cli)

## 2) Đăng nhập và link project

```bash
supabase login
supabase link --project-ref <your-project-ref>
```

## 3) Apply migration lên remote

```bash
supabase db push
```

Hoặc local dev:

```bash
supabase start
supabase db reset
```

## 4) Những module đã có trong schema

- **User & Role**: `profiles`, `customer_profiles`, `worker_profiles`, `user_addresses`
- **Booking**: `service_categories`, `services`, `bookings`, `booking_status_history`
- **Chat**: `chat_conversations`, `chat_messages`
- **Wallet & Transaction**: `wallets`, `wallet_transactions`, `withdrawal_requests`
- **Community**: `community_posts`, `community_post_reactions`, `community_comments`, `community_post_saves`

## 5) Trigger quan trọng

- Tạo user mới trong `auth.users` => tự tạo `profiles`, `wallets`, `customer_profiles`
- Update `bookings.status` => tự ghi `booking_status_history`
- Insert `chat_messages` => tự cập nhật `chat_conversations.last_message_at`
- Update `wallet_transactions.status = succeeded` => tự cộng/trừ số dư ví
- Reaction/comment bài cộng đồng => tự cập nhật `like_count`, `comment_count`

## 6) RLS

RLS đã bật cho toàn bộ bảng nghiệp vụ.

- User chỉ đọc/sửa dữ liệu của chính mình ở các bảng cá nhân (ví, giao dịch, địa chỉ,...)
- Booking/chat chỉ truy cập khi là participant (khách hoặc thợ liên quan)
- Community cho phép đọc toàn bộ (authenticated), nhưng chỉ sửa/xóa nội dung do chính user tạo

## 7) Gợi ý production tiếp theo

- Tách policy admin bằng custom claim JWT (`app_role = admin`)
- Dùng Edge Functions cho cổng thanh toán nạp tiền
- Dùng Realtime cho bảng `chat_messages`, `bookings`, `wallet_transactions`
- Thêm audit logs cho các thao tác nhạy cảm (rút tiền, hoàn tiền)

## 8) Seed dữ liệu demo (remote)

Migration `002_seed_demo_data_function.sql` tạo hàm:

```sql
select public.seed_demo_data('<customer_user_uuid>', '<worker_user_uuid>');
```

### Cách lấy UUID user:

1. Vào Supabase Dashboard → `Authentication` → `Users`
2. Copy 2 user id:
   - 1 user làm customer
   - 1 user làm worker

### Chạy seed:

```bash
supabase db push
```

Sau đó vào SQL Editor của Supabase và chạy:

```sql
select public.seed_demo_data(
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002'
);
```

Hàm sẽ tạo dữ liệu demo cho:
- Profile khách/thợ
- Booking lịch sử + trạng thái
- Conversation + messages
- Wallet + transaction nạp/rút/thu nhập
- Community posts + comments + reactions
