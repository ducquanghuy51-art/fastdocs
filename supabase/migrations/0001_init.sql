-- ============================================================================
-- FastDocs Initial Schema Migration (0001_init.sql)
-- 11 tables, Exclusive Arc, No Hard Delete, 7 Indexes, 3 Triggers, Atomic RPC, 100% RLS
-- Migration khởi tạo CSDL FastDocs (11 bảng, Exclusive Arc, No Hard Delete, 7 Index, 3 Trigger, RPC nguyên tử, RLS)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. profiles (Người dùng & Phân quyền)
-- ----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  report_cooldown_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. series (4 Bộ sách Olympic Toán)
-- ----------------------------------------------------------------------------
create table public.series (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  accent_hex text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. books (Danh mục Sách lẻ)
-- ----------------------------------------------------------------------------
create table public.books (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references public.series(id) on delete restrict,
  slug text not null unique,
  title text not null,
  subtitle text,
  author text not null default 'Ban Biên Tập FastDocs',
  cover_url text not null,
  status text not null default 'draft' check (status in ('draft', 'coming_soon', 'published', 'archived')),
  mdx_version text not null default '1.0.0',
  summary text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. combos & 5. combo_items (Gói Combo cố định)
-- ----------------------------------------------------------------------------
create table public.combos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  cover_url text,
  status text not null default 'draft' check (status in ('draft', 'coming_soon', 'published', 'archived')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.combo_items (
  combo_id uuid not null references public.combos(id) on delete restrict,
  book_id uuid not null references public.books(id) on delete restrict,
  sort_order int not null default 0,
  primary key (combo_id, book_id)
);

-- ----------------------------------------------------------------------------
-- 6. pricing_plans (Bảng giá — Exclusive Arc: chỉ thuộc book hoặc combo)
-- ----------------------------------------------------------------------------
create table public.pricing_plans (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references public.books(id) on delete restrict,
  combo_id uuid references public.combos(id) on delete restrict,
  label text not null,
  duration_days int check (duration_days is null or duration_days > 0), -- NULL = Lifetime / Trọn đời
  price_vnd int not null check (price_vnd > 0),
  is_recommended boolean not null default false,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint pricing_plans_exclusive_arc check (
    (book_id is not null and combo_id is null) or
    (book_id is null and combo_id is not null)
  )
);

-- ----------------------------------------------------------------------------
-- 7. orders (Đơn hàng & Snapshot bất biến — No Hard Delete)
-- ----------------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  pricing_plan_id uuid not null references public.pricing_plans(id) on delete restrict,
  target_type text not null check (target_type in ('book', 'combo')),
  book_id uuid references public.books(id) on delete restrict,
  combo_id uuid references public.combos(id) on delete restrict,
  -- Immutable snapshots / Bản chụp bất biến tại thời điểm tạo đơn
  snapshot_title text not null,
  snapshot_plan_label text not null,
  snapshot_duration_days int,
  amount_vnd int not null check (amount_vnd > 0),
  status text not null default 'pending' check (
    status in ('pending', 'reported_paid', 'confirmed', 'rejected_unpaid', 'cancelled', 'expired')
  ),
  reported_paid_at timestamptz,
  confirmed_at timestamptz,
  confirmed_by uuid references public.profiles(id) on delete restrict,
  rejected_at timestamptz,
  rejection_reason text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. entitlements & 9. entitlement_logs (Quyền đọc & Nhật ký đối soát)
-- ----------------------------------------------------------------------------
create table public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  book_id uuid not null references public.books(id) on delete restrict,
  expires_at timestamptz, -- NULL = Lifetime / Trọn đời
  revoked_at timestamptz,
  source_order_id uuid references public.orders(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, book_id)
);

create table public.entitlement_logs (
  id uuid primary key default gen_random_uuid(),
  entitlement_id uuid not null references public.entitlements(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  book_id uuid not null references public.books(id) on delete restrict,
  order_id uuid references public.orders(id) on delete restrict,
  actor_id uuid references public.profiles(id) on delete restrict,
  action text not null check (action in ('grant', 'extend', 'upgrade_lifetime', 'revoke', 'restore')),
  previous_expires_at timestamptz,
  new_expires_at timestamptz,
  note text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 10. reading_progress & 11. active_sessions (Tiến độ đọc & Giới hạn thiết bị)
-- ----------------------------------------------------------------------------
create table public.reading_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  last_lesson_slug text not null,
  completed_lessons jsonb not null default '[]'::jsonb,
  percent_complete int not null default 0 check (percent_complete >= 0 and percent_complete <= 100),
  updated_at timestamptz not null default now(),
  primary key (user_id, book_id)
);

create table public.active_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  device_token_hash text not null unique,
  device_label text,
  user_agent text,
  last_seen_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7 Key Indexes / 7 Chỉ mục trọng điểm
-- ----------------------------------------------------------------------------
create index idx_books_series_status on public.books(series_id, status);
create index idx_pricing_plans_book_active on public.pricing_plans(book_id) where is_active = true;
create index idx_orders_user_status on public.orders(user_id, status, created_at desc);
create index idx_orders_admin_queue on public.orders(status, created_at desc);
create index idx_entitlements_user_book on public.entitlements(user_id, book_id) where revoked_at is null;
create index idx_entitlement_logs_user on public.entitlement_logs(user_id, created_at desc);
create index idx_active_sessions_user_active on public.active_sessions(user_id, last_seen_at asc) where revoked_at is null;

-- ----------------------------------------------------------------------------
-- 3 Automatic Triggers / 3 Trigger tự động
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger trg_series_updated_at before update on public.series for each row execute function public.set_updated_at();
create trigger trg_books_updated_at before update on public.books for each row execute function public.set_updated_at();
create trigger trg_combos_updated_at before update on public.combos for each row execute function public.set_updated_at();
create trigger trg_pricing_plans_updated_at before update on public.pricing_plans for each row execute function public.set_updated_at();
create trigger trg_orders_updated_at before update on public.orders for each row execute function public.set_updated_at();
create trigger trg_entitlements_updated_at before update on public.entitlements for each row execute function public.set_updated_at();

-- Trigger 2: Auto-create profile on signup / Tự động tạo profile khi đăng ký
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger 3: Prevent self role escalation / Chặn tự nâng quyền lên admin từ client
create or replace function public.prevent_role_self_escalation()
returns trigger language plpgsql as $$
begin
  if new.role is distinct from old.role and current_setting('role', true) = 'authenticated' then
    raise exception 'Không được phép tự thay đổi vai trò tài khoản';
  end if;
  return new;
end;
$$;

create trigger trg_profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();

-- ----------------------------------------------------------------------------
-- Atomic & Idempotent RPC: confirm_order_and_grant_access
-- Duyệt đơn nguyên tử, idempotent và luôn bảo toàn Trọn đời (expires_at IS NULL)
-- ----------------------------------------------------------------------------
create or replace function public.confirm_order_and_grant_access(
  p_order_id uuid,
  p_admin_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_now timestamptz := now();
  v_book_ids uuid[];
  v_book_id uuid;
  v_ent public.entitlements%rowtype;
  v_prev_exp timestamptz;
  v_new_exp timestamptz;
  v_action text;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'message', 'Không tìm thấy đơn hàng');
  end if;

  -- Idempotent guard: already confirmed / Đã duyệt trước đó -> trả về thành công ngay
  if v_order.status = 'confirmed' then
    return jsonb_build_object('ok', true, 'idempotent', true, 'order_id', v_order.id);
  end if;

  if v_order.status not in ('pending', 'reported_paid') then
    return jsonb_build_object('ok', false, 'code', 'INVALID_STATE', 'message', 'Trạng thái đơn không hợp lệ để duyệt');
  end if;

  if v_order.target_type = 'book' then
    v_book_ids := array[v_order.book_id];
  else
    select array_agg(ci.book_id order by ci.sort_order) into v_book_ids
    from public.combo_items ci
    where ci.combo_id = v_order.combo_id;
  end if;

  foreach v_book_id in array v_book_ids loop
    select * into v_ent from public.entitlements
    where user_id = v_order.user_id and book_id = v_book_id
    for update;

    if not found then
      v_new_exp := case
        when v_order.snapshot_duration_days is null then null
        else v_now + make_interval(days => v_order.snapshot_duration_days)
      end;
      insert into public.entitlements (user_id, book_id, expires_at, source_order_id)
      values (v_order.user_id, v_book_id, v_new_exp, v_order.id)
      returning * into v_ent;
      v_prev_exp := null;
      v_action := 'grant';
    else
      v_prev_exp := v_ent.expires_at;
      -- Preserve Lifetime if already NULL / Luôn bảo toàn Trọn đời nếu đã là NULL
      if v_ent.expires_at is null and v_ent.revoked_at is null then
        v_new_exp := null;
        v_action := 'extend';
      elsif v_order.snapshot_duration_days is null then
        v_new_exp := null;
        v_action := 'upgrade_lifetime';
      else
        v_new_exp := greatest(coalesce(v_ent.expires_at, v_now), v_now) + make_interval(days => v_order.snapshot_duration_days);
        v_action := 'extend';
      end if;

      update public.entitlements
      set expires_at = v_new_exp, revoked_at = null, source_order_id = v_order.id
      where id = v_ent.id;
    end if;

    insert into public.entitlement_logs (
      entitlement_id, user_id, book_id, order_id, actor_id, action, previous_expires_at, new_expires_at, note
    ) values (
      v_ent.id, v_order.user_id, v_book_id, v_order.id, p_admin_id, v_action, v_prev_exp, v_new_exp,
      'Duyệt đơn ' || v_order.order_code
    );
  end loop;

  update public.orders
  set status = 'confirmed', confirmed_at = v_now, confirmed_by = p_admin_id
  where id = v_order.id;

  return jsonb_build_object('ok', true, 'idempotent', false, 'order_id', v_order.id);
end;
$$;

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS) on 100% of tables / Bật RLS cho toàn bộ 11 bảng
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.series enable row level security;
alter table public.books enable row level security;
alter table public.combos enable row level security;
alter table public.combo_items enable row level security;
alter table public.pricing_plans enable row level security;
alter table public.orders enable row level security;
alter table public.entitlements enable row level security;
alter table public.entitlement_logs enable row level security;
alter table public.reading_progress enable row level security;
alter table public.active_sessions enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- Public catalog read policies
create policy "series_public_read" on public.series for select using (true);
create policy "books_public_read" on public.books for select using (status in ('published', 'coming_soon') or public.is_admin());
create policy "combos_public_read" on public.combos for select using (status in ('published', 'coming_soon') or public.is_admin());
create policy "combo_items_public_read" on public.combo_items for select using (true);
create policy "pricing_plans_public_read" on public.pricing_plans for select using (is_active = true or public.is_admin());

-- User-owned & Admin policies
create policy "profiles_self_or_admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles_self_update" on public.profiles for update using (id = auth.uid() or public.is_admin());

create policy "orders_owner_or_admin_select" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "orders_owner_insert" on public.orders for insert with check (user_id = auth.uid());

create policy "entitlements_owner_or_admin_select" on public.entitlements for select using (user_id = auth.uid() or public.is_admin());
create policy "entitlement_logs_owner_or_admin_select" on public.entitlement_logs for select using (user_id = auth.uid() or public.is_admin());

create policy "reading_progress_owner_all" on public.reading_progress for all using (user_id = auth.uid() or public.is_admin());
create policy "active_sessions_owner_all" on public.active_sessions for all using (user_id = auth.uid() or public.is_admin());
