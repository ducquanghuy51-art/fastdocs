# Tài liệu 05: Thiết kế Cơ sở dữ liệu (`FastDocs`)

Cập nhật ngày 01/12/2026 — Phiên bản v1.0.  
Thuộc bộ hồ sơ thiết kế ứng dụng web bán sách **FastDocs** (`d:\1.%20App%20b%C3%A1n%20s%C3%A1ch`), tiếp nối [01-product-prd.md](./01-product-prd.md) và [04-backend-api.md](./04-backend-api.md).

---

## 1. Tổng quan & 4 Nguyên tắc Thiết kế CSDL

- **Hệ quản trị**: PostgreSQL 15+ (Supabase).
- **Quy ước thời gian & tiền tệ**: Mọi mốc thời gian dùng `TIMESTAMPTZ` (lưu UTC, hiển thị theo múi giờ `+07:00` ở giao diện); mọi số tiền VNĐ dùng `INTEGER` nguyên dương (`amount_vnd`, `price_vnd`, tuyệt đối không dùng số thực float).
- **Bốn nguyên tắc thiết kế bắt buộc**:
  1. **Exclusive Arc cho `pricing_plans`**: Thay vì dùng khóa ngoại đa hình (`target_type + target_id` không kiểm tra được toàn vẹn tham chiếu), dùng 2 cột khóa ngoại thật `book_id` và `combo_id` kèm ràng buộc `CHECK` bắt buộc đúng 1 trong 2 cột có giá trị.
  2. **Không xóa cứng (`No Hard Delete`)**: Áp dụng `ON DELETE RESTRICT` trên các bảng đã phát sinh giao dịch (`books`, `combos`, `pricing_plans`, `profiles`). Khi ngừng bán chỉ đổi `status = 'archived'` hoặc `is_active = false`, kết hợp lưu **snapshot bất biến** trên `orders` để bảo toàn lịch sử doanh thu và quyền đọc.
  3. **Bật RLS trên 100% các bảng**: Mọi bảng đều bật `ENABLE ROW LEVEL SECURITY` (Defense-in-Depth) và chỉ cho phép server (`service_role` / RPC kiểm tra `admin`) ghi dữ liệu nhạy cảm.
  4. **Nguyên tử & Idempotent**: Thao tác duyệt đơn và cộng dồn thời hạn nằm trọn trong 1 Postgres RPC có `SELECT ... FOR UPDATE`.

---

## 2. Sơ đồ Thực thể Liên kết (ERD — 11 bảng)

```mermaid
erDiagram
    profiles ||--o{ orders : "dat_don"
    profiles ||--o{ entitlements : "so_huu"
    profiles ||--o{ entitlement_logs : "co_nhat_ky"
    profiles ||--o{ reading_progress : "luu_tien_do"
    profiles ||--o{ active_sessions : "dang_nhap_thiet_bi"
    series ||--o{ books : "nhom_bo_sach"
    books ||--o{ combo_items : "thuoc_combo"
    combos ||--o{ combo_items : "bao_gom"
    books ||--o{ pricing_plans : "dinh_gia_sach"
    combos ||--o{ pricing_plans : "dinh_gia_combo"
    pricing_plans ||--o{ orders : "duoc_chon_trong"
    books ||--o{ entitlements : "cap_quyen_doc"
    books ||--o{ reading_progress : "theo_doi_doc"
    orders ||--o{ entitlement_logs : "sinh_nhat_ky"
```

---

## 3. Đặc tả chi tiết 11 bảng

### 3.1. `profiles` — Hồ sơ người dùng & Phân quyền
| Cột | Kiểu dữ liệu | Ràng buộc & Ý nghĩa |
|---|---|---|
| `id` | `UUID` | `PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE` |
| `email` | `TEXT` | `NOT NULL UNIQUE` |
| `full_name` | `TEXT` | Tên hiển thị (có thể lấy từ Google OAuth) |
| `role` | `TEXT` | `NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'))` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |

### 3.2. `series` — Bộ sách (4 bộ Olympic Toán & các môn THPT sau này)
| Cột | Kiểu dữ liệu | Ràng buộc & Ý nghĩa |
|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `slug` | `TEXT` | `NOT NULL UNIQUE` (vd: `01-to-hop-va-ly-thuyet-do-thi`) |
| `title` | `TEXT` | `NOT NULL` |
| `description` | `TEXT` | Mô tả ngắn về bộ sách |
| `subject` | `TEXT` | `NOT NULL CHECK (subject IN ('toan', 'ly', 'hoa', 'sinh', 'tin'))` |
| `sort_order` | `INTEGER` | `NOT NULL DEFAULT 0` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |

### 3.3. `books` — Danh mục Sách lẻ
| Cột | Kiểu dữ liệu | Ràng buộc & Ý nghĩa |
|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `series_id` | `UUID` | `REFERENCES series(id) ON DELETE SET NULL` |
| `slug` | `TEXT` | `NOT NULL UNIQUE` (khớp `manifest.json`) |
| `title` | `TEXT` | `NOT NULL` |
| `subtitle` | `TEXT` | Phụ đề học thuật |
| `description` | `TEXT` | Giới thiệu & đối tượng phù hợp |
| `cover_url` | `TEXT` | Đường dẫn ảnh bìa tỷ lệ chuẩn `17:24` (`.webp`) |
| `subject` | `TEXT` | `NOT NULL CHECK (subject IN ('toan', 'ly', 'hoa', 'sinh', 'tin'))` |
| `grade` | `TEXT` | Vd: `'THPT'`, `'HSG / VMO'`, `'Lớp 12'` |
| `edition` | `TEXT` | `NOT NULL DEFAULT '1.0.0'` (đồng bộ từ `manifest.json`) |
| `stats_json` | `JSONB` | `NOT NULL DEFAULT '{}'::jsonb` (số chương, bài, bài tập, hình, mô phỏng) |
| `storage_prefix` | `TEXT` | `NOT NULL` (thư mục gốc trong Storage bucket, vd: `books/ly-thuyet-do-thi-olympic`) |
| `status` | `TEXT` | `NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'coming_soon', 'published', 'archived'))` |
| `sort_order` | `INTEGER` | `NOT NULL DEFAULT 0` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |

### 3.4. `combos` & 3.5. `combo_items` — Gói Combo cố định

**`combos`**:
| Cột | Kiểu dữ liệu | Ràng buộc & Ý nghĩa |
|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `slug` | `TEXT` | `NOT NULL UNIQUE` |
| `title` | `TEXT` | `NOT NULL` |
| `description` | `TEXT` | Mô tả gói combo |
| `cover_url` | `TEXT` | Ảnh bìa `17:24` riêng (nếu null, UI xếp lớp bìa các sách thành phần) |
| `badge_text` | `TEXT` | Nhãn ngắn gọn (vd: `"Tiết kiệm 25%"`) |
| `status` | `TEXT` | `NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'coming_soon', 'published', 'archived'))` |
| `sort_order` | `INTEGER` | `NOT NULL DEFAULT 0` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |

**`combo_items`**:
| Cột | Kiểu dữ liệu | Ràng buộc & Ý nghĩa |
|---|---|---|
| `combo_id` | `UUID` | `REFERENCES combos(id) ON DELETE CASCADE` |
| `book_id` | `UUID` | `REFERENCES books(id) ON DELETE RESTRICT` |
| `sort_order` | `INTEGER` | `NOT NULL DEFAULT 0` |
| *PK ghép* | — | `PRIMARY KEY (combo_id, book_id)` |

### 3.6. `pricing_plans` — Bảng giá & Gói thời hạn (Exclusive Arc)
| Cột | Kiểu dữ liệu | Ràng buộc & Ý nghĩa |
|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `book_id` | `UUID` | `REFERENCES books(id) ON DELETE RESTRICT` |
| `combo_id` | `UUID` | `REFERENCES combos(id) ON DELETE RESTRICT` |
| `chapter_slug` | `TEXT` | `NULL` ở v1 (dự phòng mở rộng bán lẻ từng chương sau này) |
| `label` | `TEXT` | `NOT NULL` (vd: `"30 ngày"`, `"90 ngày"`, `"Trọn đời"`) |
| `duration_days` | `INTEGER` | `CHECK (duration_days IS NULL OR duration_days > 0)` (**`NULL` = Trọn đời**) |
| `price_vnd` | `INTEGER` | `NOT NULL CHECK (price_vnd >= 0)` |
| `original_price_vnd` | `INTEGER` | Giá gốc để gạch ngang nếu có (`CHECK (original_price_vnd IS NULL OR original_price_vnd >= price_vnd)`) |
| `is_recommended` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` (đánh dấu *"Phổ biến nhất"*) |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` |
| `sort_order` | `INTEGER` | `NOT NULL DEFAULT 0` |
| *Ràng buộc Arc* | — | `CHECK ((book_id IS NOT NULL AND combo_id IS NULL) OR (book_id IS NULL AND combo_id IS NOT NULL))` |

### 3.7. `orders` — Đơn hàng & Snapshot bất biến
| Cột | Kiểu dữ liệu | Ràng buộc & Ý nghĩa |
|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `order_code` | `TEXT` | `NOT NULL UNIQUE` (vd: `FD7A9M2K`) |
| `user_id` | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT` |
| `plan_id` | `UUID` | `NOT NULL REFERENCES pricing_plans(id) ON DELETE RESTRICT` |
| `book_id` | `UUID` | `REFERENCES books(id) ON DELETE RESTRICT` |
| `combo_id` | `UUID` | `REFERENCES combos(id) ON DELETE RESTRICT` |
| `product_title_snapshot` | `TEXT` | `NOT NULL` (tên sách/combo tại thời điểm đặt) |
| `plan_label_snapshot` | `TEXT` | `NOT NULL` (tên gói tại thời điểm đặt) |
| `duration_days_snapshot` | `INTEGER` | `NULL` nếu là Trọn đời |
| `amount_vnd` | `INTEGER` | `NOT NULL CHECK (amount_vnd >= 0)` |
| `payment_method` | `TEXT` | `NOT NULL DEFAULT 'vietqr_manual' CHECK (payment_method IN ('vietqr_manual', 'vietqr_auto'))` |
| `status` | `TEXT` | `NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reported_paid', 'confirmed', 'rejected_unpaid', 'cancelled', 'expired'))` |
| `transfer_note` | `TEXT` | Ghi chú người chuyển (≤ 200 ký tự) |
| `rejection_reason` | `TEXT` | Lý do nếu Admin đánh dấu `rejected_unpaid` |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` (`created_at + INTERVAL '24 hours'`) |
| `reported_paid_at` | `TIMESTAMPTZ` | Thời điểm khách bấm *"Tôi đã chuyển khoản"* |
| `confirmed_at` | `TIMESTAMPTZ` | Thời điểm mở khóa & bắt đầu tính hạn đọc |
| `confirmed_by` | `UUID` | `REFERENCES profiles(id) ON DELETE SET NULL` |
| `rejected_at` | `TIMESTAMPTZ` | Thời điểm Admin từ chối (dùng cho hạ nhiệt 24h) |
| `cancelled_at` | `TIMESTAMPTZ` | Thời điểm hủy đơn |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |

### 3.8. `entitlements` & 3.9. `entitlement_logs` — Quyền đọc & Nhật ký đối soát

**`entitlements`**:
| Cột | Kiểu dữ liệu | Ràng buộc & Ý nghĩa |
|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `user_id` | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT` |
| `book_id` | `UUID` | `NOT NULL REFERENCES books(id) ON DELETE RESTRICT` |
| `scope` | `TEXT` | `NOT NULL DEFAULT 'book' CHECK (scope IN ('book', 'chapter'))` |
| `chapter_slug` | `TEXT` | `NULL` ở v1 |
| `expires_at` | `TIMESTAMPTZ` | `NULL` = **Trọn đời**; ngược lại là mốc hết hạn |
| `revoked_at` | `TIMESTAMPTZ` | `NULL` nếu đang hiệu lực |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |

**`entitlement_logs`**:
| Cột | Kiểu dữ liệu | Ràng buộc & Ý nghĩa |
|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `user_id` | `UUID` | `NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT` |
| `book_id` | `UUID` | `NOT NULL REFERENCES books(id) ON DELETE RESTRICT` |
| `order_id` | `UUID` | `REFERENCES orders(id) ON DELETE SET NULL` (`NULL` nếu Admin cấp tay) |
| `actor_id` | `UUID` | `REFERENCES profiles(id) ON DELETE SET NULL` (`NULL` nếu webhook tự động) |
| `action` | `TEXT` | `NOT NULL CHECK (action IN ('grant', 'extend', 'upgrade_lifetime', 'revoke'))` |
| `days_added` | `INTEGER` | Số ngày cộng thêm (`NULL` nếu Trọn đời hoặc thu hồi) |
| `previous_expires_at` | `TIMESTAMPTZ` | Hạn cũ trước khi thay đổi |
| `new_expires_at` | `TIMESTAMPTZ` | Hạn mới sau khi thay đổi (`NULL` nếu Trọn đời) |
| `note` | `TEXT` | Lý do thao tác |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` |

### 3.10. `reading_progress` & 3.11. `active_sessions`

**`reading_progress`**:
- `user_id (UUID FK -> profiles ON DELETE CASCADE)`, `book_id (UUID FK -> books ON DELETE CASCADE)`, `lesson_slug (TEXT NOT NULL)`, `block_id (TEXT NULL)`, `percent (SMALLINT NOT NULL DEFAULT 0 CHECK (percent BETWEEN 0 AND 100))`, `updated_at (TIMESTAMPTZ NOT NULL DEFAULT NOW())`.
- `PRIMARY KEY (user_id, book_id)`.

**`active_sessions`**:
- `id (UUID PK DEFAULT gen_random_uuid())`, `user_id (UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE)`, `device_token_hash (TEXT NOT NULL UNIQUE)`, `device_label (TEXT NOT NULL)`, `created_at (TIMESTAMPTZ NOT NULL DEFAULT NOW())`, `last_seen_at (TIMESTAMPTZ NOT NULL DEFAULT NOW())`, `revoked_at (TIMESTAMPTZ NULL)`.

---

## 4. Chiến lược Đánh chỉ mục (Indexing Plan)

| Tên Index | Bảng & Cột | Mục đích tối ưu |
|---|---|---|
| `uq_entitlements_user_book` | `UNIQUE ON entitlements(user_id, book_id) WHERE scope = 'book'` | Tra cứu `canRead()` trong `< 1ms` và hỗ trợ `ON CONFLICT` |
| `idx_active_sessions_valid` | `ON active_sessions(user_id, device_token_hash) WHERE revoked_at IS NULL` | Xác thực thiết bị tại trang đọc và đếm số thiết bị đang hoạt động |
| `idx_orders_admin_queue` | `ON orders(status, reported_paid_at DESC)` | Tải tức thì tab **Chờ duyệt** trên `/admin/orders` |
| `idx_orders_user_guard` | `ON orders(user_id, status, rejected_at)` | Kiểm tra nhanh hạn mức 2 đơn chờ & hạ nhiệt 24h |
| `idx_pricing_plans_book` | `ON pricing_plans(book_id, sort_order) WHERE is_active = TRUE` | Tải bảng giá trang chi tiết sách |
| `idx_pricing_plans_combo` | `ON pricing_plans(combo_id, sort_order) WHERE is_active = TRUE` | Tải bảng giá trang chi tiết combo |
| `idx_entitlement_logs_user` | `ON entitlement_logs(user_id, created_at DESC)` | Tra cứu lịch sử cấp/gia hạn quyền trong `/admin/entitlements` |

---

## 5. Thiết kế Trigger & Postgres RPC Nguyên tử

### 5.1. Các Trigger tự động
1. **`handle_new_user()` (`AFTER INSERT ON auth.users`)**: Tự động chèn bản ghi tương ứng vào `public.profiles` với `role = 'user'`.
2. **`prevent_role_self_escalation()` (`BEFORE UPDATE ON public.profiles`)**: Nếu `current_setting('request.jwt.claim.role', true) <> 'service_role'` và `NEW.role IS DISTINCT FROM OLD.role` → ném lỗi chặn mọi hành vi tự nâng quyền thành `admin`.
3. **`set_updated_at()`**: Gắn cho `profiles`, `books`, `combos`, `orders`, `entitlements`, `reading_progress` để tự động cập nhật `updated_at = NOW()`.

### 5.2. Mã SQL chuẩn của RPC `confirm_order_and_grant_access`
Hàm dùng `SECURITY DEFINER`, khóa dòng `FOR UPDATE`, **idempotent** và xử lý đúng cả 4 trường hợp cộng dồn ngày / bảo toàn Trọn đời:

```sql
CREATE OR REPLACE FUNCTION public.confirm_order_and_grant_access(
  p_order_id UUID,
  p_actor_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order orders%ROWTYPE;
  v_book_ids UUID[];
  v_book_id UUID;
  v_now TIMESTAMPTZ := NOW();
  v_old_ent entitlements%ROWTYPE;
  v_has_old BOOLEAN;
  v_new_expires TIMESTAMPTZ;
  v_action TEXT;
BEGIN
  SELECT * INTO v_order FROM orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ORDER_NOT_FOUND';
  END IF;

  -- Idempotent: đã duyệt rồi thì trả về ngay, không cộng đôi ngày
  IF v_order.status = 'confirmed' THEN
    RETURN jsonb_build_object('order_id', v_order.id, 'already_confirmed', true);
  END IF;

  IF v_order.status NOT IN ('pending', 'reported_paid') THEN
    RAISE EXCEPTION 'INVALID_STATE_TRANSITION:%', v_order.status;
  END IF;

  IF v_order.book_id IS NOT NULL THEN
    v_book_ids := ARRAY[v_order.book_id];
  ELSE
    SELECT ARRAY_AGG(book_id ORDER BY sort_order) INTO v_book_ids
    FROM combo_items WHERE combo_id = v_order.combo_id;
  END IF;

  FOREACH v_book_id IN ARRAY v_book_ids LOOP
    SELECT * INTO v_old_ent FROM entitlements
    WHERE user_id = v_order.user_id AND book_id = v_book_id AND scope = 'book'
    FOR UPDATE;
    v_has_old := FOUND;

    -- Ma trận 4 trường hợp cộng dồn & bảo toàn Trọn đời
    IF v_has_old AND v_old_ent.revoked_at IS NULL AND v_old_ent.expires_at IS NULL THEN
      v_new_expires := NULL;
      v_action := 'extend';
    ELSIF v_order.duration_days_snapshot IS NULL THEN
      v_new_expires := NULL;
      v_action := CASE WHEN v_has_old THEN 'upgrade_lifetime' ELSE 'grant' END;
    ELSE
      IF v_has_old AND v_old_ent.revoked_at IS NULL AND v_old_ent.expires_at > v_now THEN
        v_new_expires := v_old_ent.expires_at + make_interval(days => v_order.duration_days_snapshot);
        v_action := 'extend';
      ELSE
        v_new_expires := v_now + make_interval(days => v_order.duration_days_snapshot);
        v_action := CASE WHEN v_has_old THEN 'extend' ELSE 'grant' END;
      END IF;
    END IF;

    INSERT INTO entitlements (user_id, book_id, scope, expires_at, revoked_at)
    VALUES (v_order.user_id, v_book_id, 'book', v_new_expires, NULL)
    ON CONFLICT (user_id, book_id) WHERE scope = 'book'
    DO UPDATE SET expires_at = EXCLUDED.expires_at, revoked_at = NULL, updated_at = v_now;

    INSERT INTO entitlement_logs (
      user_id, book_id, order_id, actor_id, action, days_added, previous_expires_at, new_expires_at, note
    ) VALUES (
      v_order.user_id, v_book_id, v_order.id, p_actor_id, v_action, v_order.duration_days_snapshot,
      CASE WHEN v_has_old THEN v_old_ent.expires_at ELSE NULL END, v_new_expires,
      'Duyệt đơn ' || v_order.order_code
    );
  END LOOP;

  UPDATE orders
  SET status = 'confirmed', confirmed_at = v_now, confirmed_by = p_actor_id, updated_at = v_now
  WHERE id = v_order.id;

  RETURN jsonb_build_object('order_id', v_order.id, 'already_confirmed', false, 'confirmed_at', v_now);
END;
$$;
```

---

## 6. Ma trận Chính sách Row Level Security (RLS)

Mọi bảng đều bật `ENABLE ROW LEVEL SECURITY`. Quyền ghi các bảng nghiệp vụ đi qua `service_role` ở Next.js API Route Handlers (sau khi đã kiểm tra Auth/Device/AdminGuard):

| Bảng | `anon` (Chưa đăng nhập) | `authenticated` (Học viên) | `service_role` (Next.js Server) |
|---|---|---|---|
| `series` | `SELECT` tất cả | `SELECT` tất cả | Toàn quyền |
| `books`, `combos` | `SELECT` khi `status IN ('coming_soon', 'published')` | `SELECT` khi `status IN ('coming_soon', 'published')` (hoặc sách mình đang có quyền) | Toàn quyền |
| `combo_items` | `SELECT` (thuộc combo công khai) | `SELECT` | Toàn quyền |
| `pricing_plans` | `SELECT` khi `is_active = TRUE` | `SELECT` khi `is_active = TRUE` | Toàn quyền |
| `profiles` | Không | `SELECT` dòng của chính mình (`auth.uid() = id`); sửa `full_name` | Toàn quyền |
| `orders` | Không | `SELECT` đơn của chính mình (`auth.uid() = user_id`) | Toàn quyền |
| `entitlements` | Không | `SELECT` quyền của chính mình (`auth.uid() = user_id`) | Toàn quyền |
| `entitlement_logs` | Không | Không (chỉ Admin xem qua Server API) | Toàn quyền |
| `reading_progress` | Không | `SELECT` / `INSERT` / `UPDATE` dòng của chính mình | Toàn quyền |
| `active_sessions` | Không | `SELECT` phiên của chính mình | Toàn quyền |

---

## 7. Tương đương dữ liệu ở chế độ Mock (`LocalJsonRepository`)

- Khi `DATA_BACKEND=mock`, dữ liệu 11 bảng được lưu dưới dạng 1 file cấu trúc chuẩn trong `.local-data/db.json` (tự tạo từ dữ liệu seed mẫu của bộ 4 series và `book-01` nếu chưa tồn tại).
- Mọi thao tác ghi qua `LocalJsonRepository` đều đi qua một **hàng đợi khóa tuần tự (in-process async mutex)** và áp dụng đúng logic kiểm tra ràng buộc, Lazy Expiration 24h, ma trận cộng dồn thời hạn và idempotency y hệt hàm SQL ở mục 5.2.
- Nhờ vậy, khi kiểm thử trên máy chưa nối Supabase, hành vi nghiệp vụ khớp 100% với bản chạy thật.

---

## 8. Chiến lược Migration, Seed & Backup

1. **Migration tiến tới (Forward-only)**:
   - Đặt file khởi tạo toàn bộ 11 bảng, index, trigger, RPC và RLS tại `supabase/migrations/0001_init.sql`.
   - Mọi thay đổi schema về sau (ví dụ mở rộng bán từng chương lẻ) tạo file mới `0002_...sql`, không sửa file cũ đã chạy trên môi trường thật.
2. **Gán quyền Admin đầu tiên**:
   - Đăng ký tài khoản của bạn trên web như người dùng bình thường, sau đó chạy 1 câu lệnh duy nhất trong Supabase SQL Editor:
     `UPDATE public.profiles SET role = 'admin' WHERE email = 'email-cua-ban@gmail.com';`
3. **Sao lưu (Backup)**:
   - Sử dụng bản sao lưu hằng ngày tự động của Supabase, kết hợp xuất dump SQL định kỳ trước mỗi đợt mở bán sách mới hoặc trước khi chạy migration mới.
