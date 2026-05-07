-- Demo seed helper for remote Supabase project.
-- Usage (after db push):
--   select public.seed_demo_data('<customer_user_uuid>', '<worker_user_uuid>');

create or replace function public.seed_demo_data(p_customer_id uuid, p_worker_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_booking_1 uuid := gen_random_uuid();
  v_booking_2 uuid := gen_random_uuid();
  v_conv_1 uuid := gen_random_uuid();
  v_post_1 uuid := gen_random_uuid();
  v_post_2 uuid := gen_random_uuid();
  v_customer_wallet uuid;
  v_worker_wallet uuid;
begin
  if p_customer_id is null or p_worker_id is null then
    raise exception 'customer_id and worker_id are required';
  end if;

  if p_customer_id = p_worker_id then
    raise exception 'customer_id and worker_id must be different';
  end if;

  -- Ensure auth users exist (FK from profiles -> auth.users)
  if not exists (select 1 from auth.users where id = p_customer_id) then
    raise exception 'customer_id % does not exist in auth.users', p_customer_id;
  end if;
  if not exists (select 1 from auth.users where id = p_worker_id) then
    raise exception 'worker_id % does not exist in auth.users', p_worker_id;
  end if;

  -- Base profiles
  insert into public.profiles (id, role, full_name, phone, avatar_url, is_active)
  values
    (p_customer_id, 'customer', 'Khách Hàng Demo', '0909000001', null, true),
    (p_worker_id, 'worker', 'Thợ Demo Tasknow', '0909000002', null, true)
  on conflict (id) do update
  set
    role = excluded.role,
    full_name = excluded.full_name,
    phone = excluded.phone,
    is_active = true,
    updated_at = now();

  insert into public.customer_profiles (user_id, loyalty_points, default_address)
  values (p_customer_id, 120, 'Quận 7, TP.HCM')
  on conflict (user_id) do update
  set loyalty_points = excluded.loyalty_points,
      default_address = excluded.default_address,
      updated_at = now();

  insert into public.worker_profiles (
    user_id,
    bio,
    skills,
    service_areas,
    rating,
    total_jobs,
    is_online,
    is_verified,
    bank_name,
    bank_account_no,
    bank_account_name
  )
  values (
    p_worker_id,
    'Thợ demo phục vụ test end-to-end.',
    array['Dọn dẹp theo giờ', 'Tổng vệ sinh'],
    array['Quận 1', 'Quận 7', 'Thủ Đức'],
    4.9,
    148,
    true,
    true,
    'Vietcombank',
    '0123456789',
    'THO DEMO TASKNOW'
  )
  on conflict (user_id) do update
  set
    bio = excluded.bio,
    skills = excluded.skills,
    service_areas = excluded.service_areas,
    rating = excluded.rating,
    total_jobs = excluded.total_jobs,
    is_online = excluded.is_online,
    is_verified = excluded.is_verified,
    bank_name = excluded.bank_name,
    bank_account_no = excluded.bank_account_no,
    bank_account_name = excluded.bank_account_name,
    updated_at = now();

  -- Ensure wallets
  insert into public.wallets (owner_id, available_balance, pending_balance, currency)
  values
    (p_customer_id, 1600000, 0, 'VND'),
    (p_worker_id, 2750000, 0, 'VND')
  on conflict (owner_id) do update
  set
    available_balance = excluded.available_balance,
    pending_balance = excluded.pending_balance,
    currency = excluded.currency,
    updated_at = now();

  select id into v_customer_wallet from public.wallets where owner_id = p_customer_id;
  select id into v_worker_wallet from public.wallets where owner_id = p_worker_id;

  -- Demo bookings (clear old demo ones first)
  delete from public.bookings
  where customer_id = p_customer_id
    and worker_id = p_worker_id
    and note like '[DEMO_SEED]%';

  insert into public.bookings (
    id,
    customer_id,
    worker_id,
    service_id,
    status,
    scheduled_start_at,
    scheduled_end_at,
    address_text,
    note,
    subtotal_amount,
    platform_fee,
    discount_amount,
    total_amount
  )
  values
    (
      v_booking_1,
      p_customer_id,
      p_worker_id,
      (select id from public.services order by created_at asc limit 1),
      'confirmed',
      now() + interval '3 hour',
      now() + interval '5 hour',
      'Sunrise City, Quận 7, TP.HCM',
      '[DEMO_SEED] Đơn đã nhận',
      450000,
      45000,
      0,
      495000
    ),
    (
      v_booking_2,
      p_customer_id,
      p_worker_id,
      (select id from public.services order by created_at asc offset 1 limit 1),
      'in_progress',
      now() - interval '30 minute',
      now() + interval '90 minute',
      'Masteri Thảo Điền, Thủ Đức, TP.HCM',
      '[DEMO_SEED] Đơn đang làm',
      700000,
      70000,
      50000,
      720000
    );

  -- Conversation + messages
  delete from public.chat_conversations
  where customer_id = p_customer_id
    and worker_id = p_worker_id
    and booking_id is null;

  insert into public.chat_conversations (id, booking_id, customer_id, worker_id, last_message_at)
  values (v_conv_1, v_booking_1, p_customer_id, p_worker_id, now())
  on conflict (booking_id) do update
  set customer_id = excluded.customer_id,
      worker_id = excluded.worker_id,
      last_message_at = excluded.last_message_at,
      updated_at = now();

  insert into public.chat_messages (conversation_id, sender_id, message_type, content, created_at)
  values
    (v_conv_1, p_customer_id, 'text', 'Chị ơi em ở nhà rồi nhé, chị qua giúp em ạ.', now() - interval '18 minute'),
    (v_conv_1, p_worker_id, 'text', 'Ok em, chị tới trong 20 phút nữa.', now() - interval '14 minute'),
    (v_conv_1, p_customer_id, 'text', 'Dạ em cảm ơn chị.', now() - interval '12 minute');

  -- Wallet transactions (demo history)
  delete from public.wallet_transactions
  where owner_id in (p_customer_id, p_worker_id)
    and note like '[DEMO_SEED]%';

  insert into public.wallet_transactions (
    wallet_id, owner_id, booking_id, tx_type, status, amount, fee_amount, note, applied_at, created_at
  )
  values
    (v_customer_wallet, p_customer_id, null, 'topup', 'succeeded', 1000000, 0, '[DEMO_SEED] Nạp ví', now(), now() - interval '2 day'),
    (v_customer_wallet, p_customer_id, v_booking_1, 'booking_payment', 'succeeded', 495000, 0, '[DEMO_SEED] Thanh toán đơn', now(), now() - interval '3 hour'),
    (v_worker_wallet, p_worker_id, v_booking_1, 'booking_income', 'succeeded', 410000, 0, '[DEMO_SEED] Thu nhập đơn', now(), now() - interval '2 hour'),
    (v_worker_wallet, p_worker_id, null, 'withdrawal', 'pending', 1200000, 15000, '[DEMO_SEED] Yêu cầu rút tiền', null, now() - interval '1 hour');

  -- Community demo posts
  delete from public.community_posts
  where author_id in (p_customer_id, p_worker_id)
    and (title like '[DEMO_SEED]%' or content like '[DEMO_SEED]%');

  insert into public.community_posts (id, author_id, topic, title, content, is_pinned, share_count, created_at)
  values
    (
      v_post_1,
      p_customer_id,
      'Chia sẻ',
      '[DEMO_SEED] Cảm nhận dịch vụ hôm nay',
      '[DEMO_SEED] Mình vừa trải nghiệm dọn dẹp theo giờ và rất hài lòng.',
      false,
      2,
      now() - interval '5 hour'
    ),
    (
      v_post_2,
      p_worker_id,
      'Mẹo vặt',
      '[DEMO_SEED] Mẹo giữ nhà gọn trong 10 phút',
      '[DEMO_SEED] Chia sẻ từ thợ: chia khu vực theo ưu tiên, làm từ khô đến ướt.',
      true,
      5,
      now() - interval '1 day'
    );

  insert into public.community_comments (post_id, user_id, content, created_at)
  values
    (v_post_1, p_worker_id, 'Cảm ơn bạn đã tin tưởng dịch vụ bên mình!', now() - interval '4 hour'),
    (v_post_2, p_customer_id, 'Mẹo hay quá chị ơi, em sẽ áp dụng.', now() - interval '20 hour');

  insert into public.community_post_reactions (post_id, user_id)
  values
    (v_post_1, p_worker_id),
    (v_post_2, p_customer_id)
  on conflict (post_id, user_id) do nothing;

  return jsonb_build_object(
    'ok', true,
    'customer_id', p_customer_id,
    'worker_id', p_worker_id,
    'bookings_created', 2,
    'conversation_id', v_conv_1,
    'posts_created', 2
  );
end;
$$;
