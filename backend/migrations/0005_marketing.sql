-- Маркетинг ба нэмэлт: купон, хүслийн жагсаалт, сэтгэгдэл, хүргэлтийн арга,
-- баннер, CMS хуудас (орчуулгатай), тохиргоо ба мэдэгдлийн лог.
BEGIN;

-- Купон. type: percent | fixed | free_shipping.
-- value: percent бол хувь (0-100), fixed бол бүхэл төгрөг.
CREATE TABLE IF NOT EXISTS core_coupon (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code            varchar(50) NOT NULL,
    type            varchar(20) NOT NULL DEFAULT 'percent',
    value           bigint      NOT NULL DEFAULT 0,
    min_subtotal    bigint      NOT NULL DEFAULT 0,
    starts_at       timestamptz,
    ends_at         timestamptz,
    usage_limit     integer     NOT NULL DEFAULT 0,
    used_count      integer     NOT NULL DEFAULT 0,
    is_disabled     boolean     NOT NULL DEFAULT false,
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_coupon_code ON core_coupon (code) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_coupon_deleted_at ON core_coupon (deleted_at);

-- Купон ашигласан бүртгэл (лог тул зөвхөн created_at). Нэг захиалгад нэг л удаа.
CREATE TABLE IF NOT EXISTS core_coupon_redemption (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    coupon_id       uuid   NOT NULL REFERENCES core_coupon (id) ON DELETE RESTRICT,
    order_id        uuid   NOT NULL REFERENCES core_order (id) ON DELETE RESTRICT,
    customer_id     uuid REFERENCES core_customer (id) ON DELETE RESTRICT,
    amount          bigint NOT NULL DEFAULT 0,
    created_at      timestamptz,
    created_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_coupon_redemption ON core_coupon_redemption (coupon_id, order_id);
CREATE INDEX IF NOT EXISTS idx_core_coupon_redemption_customer_id ON core_coupon_redemption (customer_id);

-- Хүслийн жагсаалт (цэвэр холбоос тул updated/deleted талбаргүй).
CREATE TABLE IF NOT EXISTS core_wishlist (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id uuid NOT NULL REFERENCES core_customer (id) ON DELETE RESTRICT,
    variant_id  uuid NOT NULL REFERENCES core_product_variant (id) ON DELETE RESTRICT,
    created_at  timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_wishlist ON core_wishlist (customer_id, variant_id);
CREATE INDEX IF NOT EXISTS idx_core_wishlist_variant_id ON core_wishlist (variant_id);

-- Барааны сэтгэгдэл. status: pending | approved | rejected (админ зөвшөөрнө).
CREATE TABLE IF NOT EXISTS core_review (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      uuid         NOT NULL REFERENCES core_product (id) ON DELETE RESTRICT,
    customer_id     uuid REFERENCES core_customer (id) ON DELETE RESTRICT,
    order_id        uuid REFERENCES core_order (id) ON DELETE RESTRICT,
    rating          smallint     NOT NULL DEFAULT 0,
    author_name     varchar(200) NOT NULL DEFAULT '',
    body            text         NOT NULL DEFAULT '',
    status          varchar(20)  NOT NULL DEFAULT 'pending',
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE INDEX IF NOT EXISTS idx_core_review_product_id ON core_review (product_id, status);
CREATE INDEX IF NOT EXISTS idx_core_review_customer_id ON core_review (customer_id);
CREATE INDEX IF NOT EXISTS idx_core_review_deleted_at ON core_review (deleted_at);

-- Хүргэлтийн арга. free_above: үүнээс дээш дүнтэй захиалгад үнэгүй (0 = үнэгүй болохгүй).
-- zones: хамрах бүс нутгийн жагсаалт (jsonb).
CREATE TABLE IF NOT EXISTS core_shipping_method (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code            varchar(50)  NOT NULL,
    name            varchar(200) NOT NULL,
    description     text         NOT NULL DEFAULT '',
    price           bigint       NOT NULL DEFAULT 0,
    free_above      bigint       NOT NULL DEFAULT 0,
    estimated_days  integer      NOT NULL DEFAULT 0,
    zones           jsonb,
    sort_order      integer      NOT NULL DEFAULT 0,
    is_disabled     boolean      NOT NULL DEFAULT false,
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_shipping_method_code ON core_shipping_method (code) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_shipping_method_deleted_at ON core_shipping_method (deleted_at);

-- Баннер. placement: home_hero | home_strip | category_top ...
CREATE TABLE IF NOT EXISTS core_banner (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    placement       varchar(50)  NOT NULL DEFAULT '',
    title           varchar(200) NOT NULL DEFAULT '',
    subtitle        varchar(300) NOT NULL DEFAULT '',
    image_url       text         NOT NULL DEFAULT '',
    link_url        text         NOT NULL DEFAULT '',
    sort_order      integer      NOT NULL DEFAULT 0,
    is_hidden       boolean      NOT NULL DEFAULT false,
    starts_at       timestamptz,
    ends_at         timestamptz,
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE INDEX IF NOT EXISTS idx_core_banner_placement ON core_banner (placement, sort_order);
CREATE INDEX IF NOT EXISTS idx_core_banner_deleted_at ON core_banner (deleted_at);

-- CMS хуудас (Бидний тухай, Нөхцөл ...). Текст нь орчуулгын хүснэгтэд.
CREATE TABLE IF NOT EXISTS core_cms_page (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug            varchar(160) NOT NULL,
    is_published    boolean      NOT NULL DEFAULT false,
    sort_order      integer      NOT NULL DEFAULT 0,
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_cms_page_slug ON core_cms_page (slug) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_cms_page_deleted_at ON core_cms_page (deleted_at);

-- CMS хуудасны орчуулга.
CREATE TABLE IF NOT EXISTS core_cms_page_translation (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    page_id          uuid         NOT NULL REFERENCES core_cms_page (id) ON DELETE RESTRICT,
    locale           varchar(5)   NOT NULL,
    title            varchar(300) NOT NULL DEFAULT '',
    body             text         NOT NULL DEFAULT '',
    meta_description text         NOT NULL DEFAULT '',
    created_at       timestamptz,
    updated_at       timestamptz,
    deleted_at       timestamptz,
    created_user_id  uuid,
    updated_user_id  uuid,
    deleted_user_id  uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_cms_page_translation ON core_cms_page_translation (page_id, locale) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_cms_page_translation_deleted_at ON core_cms_page_translation (deleted_at);

-- Системийн тохиргоо — түлхүүр бүрт jsonb утга.
CREATE TABLE IF NOT EXISTS core_setting (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    key             varchar(100) NOT NULL,
    value           jsonb,
    description     text         NOT NULL DEFAULT '',
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_setting_key ON core_setting (key) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_setting_deleted_at ON core_setting (deleted_at);

-- Мэдэгдлийн лог (лог тул зөвхөн created_at). channel: email | sms.
CREATE TABLE IF NOT EXISTS core_notification_log (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    channel         varchar(20)  NOT NULL DEFAULT '',
    template        varchar(100) NOT NULL DEFAULT '',
    recipient       varchar(200) NOT NULL DEFAULT '',
    status          varchar(20)  NOT NULL DEFAULT '',
    reference_id    uuid,
    payload         jsonb,
    error           text         NOT NULL DEFAULT '',
    sent_at         timestamptz,
    created_at      timestamptz,
    created_user_id uuid
);
CREATE INDEX IF NOT EXISTS idx_core_notification_log_recipient ON core_notification_log (recipient, created_at);
CREATE INDEX IF NOT EXISTS idx_core_notification_log_reference_id ON core_notification_log (reference_id);

COMMIT;
