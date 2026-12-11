-- Худалдан авагч, хаяг, сагс, захиалга ба төлбөр.
-- Захиалгад барааны нэр/үнэ ба хүргэлтийн хаягийг snapshot болгон хадгална —
-- дараа бараа эсвэл хаяг өөрчлөгдсөн ч хуучин захиалга хэвээрээ харагдана.
BEGIN;

-- Худалдан авагч. Зочноор (guest) захиалга өгч болох тул захиалгад customer_id нь nullable.
CREATE TABLE IF NOT EXISTS core_customer (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email             varchar(200) NOT NULL,
    phone             varchar(20)  NOT NULL DEFAULT '',
    password_hash     text         NOT NULL DEFAULT '',
    name              varchar(200) NOT NULL DEFAULT '',
    locale            varchar(5)   NOT NULL DEFAULT 'mn',
    email_verified_at timestamptz,
    last_login_at     timestamptz,
    is_disabled       boolean      NOT NULL DEFAULT false,
    created_at        timestamptz,
    updated_at        timestamptz,
    deleted_at        timestamptz,
    created_user_id   uuid,
    updated_user_id   uuid,
    deleted_user_id   uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_customer_email ON core_customer (email) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_customer_phone ON core_customer (phone);
CREATE INDEX IF NOT EXISTS idx_core_customer_deleted_at ON core_customer (deleted_at);

-- Хүргэлтийн хаяг (Монголын хаягийн бүтэц: аймаг/хот, сум/дүүрэг, баг/хороо).
CREATE TABLE IF NOT EXISTS core_address (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id     uuid         NOT NULL REFERENCES core_customer (id) ON DELETE RESTRICT,
    receiver_name   varchar(200) NOT NULL DEFAULT '',
    phone           varchar(20)  NOT NULL DEFAULT '',
    province        varchar(100) NOT NULL DEFAULT '',
    district        varchar(100) NOT NULL DEFAULT '',
    khoroo          varchar(100) NOT NULL DEFAULT '',
    detail          text         NOT NULL DEFAULT '',
    is_default      boolean      NOT NULL DEFAULT false,
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE INDEX IF NOT EXISTS idx_core_address_customer_id ON core_address (customer_id);
CREATE INDEX IF NOT EXISTS idx_core_address_deleted_at ON core_address (deleted_at);

-- Сагс. token нь зочны сагсыг таних түлхүүр (cookie-д хадгалагдана).
-- Купоныг зөвхөн кодоор нь хадгалж, checkout үед дахин шалгана.
CREATE TABLE IF NOT EXISTS core_cart (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    token           varchar(64) NOT NULL,
    customer_id     uuid REFERENCES core_customer (id) ON DELETE RESTRICT,
    currency        varchar(3)  NOT NULL DEFAULT 'MNT',
    coupon_code     varchar(50) NOT NULL DEFAULT '',
    expires_at      timestamptz,
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_cart_token ON core_cart (token) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_cart_customer_id ON core_cart (customer_id);
CREATE INDEX IF NOT EXISTS idx_core_cart_deleted_at ON core_cart (deleted_at);

-- Сагсны мөр. unit_price_snapshot нь сагсанд хийх үеийн үнэ.
CREATE TABLE IF NOT EXISTS core_cart_item (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id             uuid    NOT NULL REFERENCES core_cart (id) ON DELETE RESTRICT,
    variant_id          uuid    NOT NULL REFERENCES core_product_variant (id) ON DELETE RESTRICT,
    quantity            integer NOT NULL DEFAULT 1,
    unit_price_snapshot bigint  NOT NULL DEFAULT 0,
    created_at          timestamptz,
    updated_at          timestamptz,
    deleted_at          timestamptz,
    created_user_id     uuid,
    updated_user_id     uuid,
    deleted_user_id     uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_cart_item ON core_cart_item (cart_id, variant_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_cart_item_variant_id ON core_cart_item (variant_id);
CREATE INDEX IF NOT EXISTS idx_core_cart_item_deleted_at ON core_cart_item (deleted_at);

-- Захиалга.
-- status:            pending | confirmed | packed | shipped | delivered | cancelled | refunded
-- payment_status:    unpaid | pending | paid | failed | refunded
-- fulfillment_status: unfulfilled | partial | fulfilled
-- reserved_until: үлдэгдлийг хүртэл барих хугацаа (QPay 15 мин, данс/бэлэн 24 цаг).
CREATE TABLE IF NOT EXISTS core_order (
    id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number         varchar(32)  NOT NULL,
    customer_id          uuid REFERENCES core_customer (id) ON DELETE RESTRICT,
    status               varchar(20)  NOT NULL DEFAULT 'pending',
    payment_status       varchar(20)  NOT NULL DEFAULT 'unpaid',
    fulfillment_status   varchar(20)  NOT NULL DEFAULT 'unfulfilled',
    currency             varchar(3)   NOT NULL DEFAULT 'MNT',
    subtotal             bigint       NOT NULL DEFAULT 0,
    discount_total       bigint       NOT NULL DEFAULT 0,
    shipping_total       bigint       NOT NULL DEFAULT 0,
    grand_total          bigint       NOT NULL DEFAULT 0,
    coupon_code          varchar(50)  NOT NULL DEFAULT '',
    shipping_method_code varchar(50)  NOT NULL DEFAULT '',
    customer_email       varchar(200) NOT NULL DEFAULT '',
    receiver_name        varchar(200) NOT NULL DEFAULT '',
    receiver_phone       varchar(20)  NOT NULL DEFAULT '',
    province             varchar(100) NOT NULL DEFAULT '',
    district             varchar(100) NOT NULL DEFAULT '',
    khoroo               varchar(100) NOT NULL DEFAULT '',
    address_detail       text         NOT NULL DEFAULT '',
    note                 text         NOT NULL DEFAULT '',
    reserved_until       timestamptz,
    confirmed_at         timestamptz,
    cancelled_at         timestamptz,
    created_at           timestamptz,
    updated_at           timestamptz,
    deleted_at           timestamptz,
    created_user_id      uuid,
    updated_user_id      uuid,
    deleted_user_id      uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_order_number ON core_order (order_number) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_order_customer_id ON core_order (customer_id);
CREATE INDEX IF NOT EXISTS idx_core_order_status ON core_order (status, payment_status);
CREATE INDEX IF NOT EXISTS idx_core_order_created_at ON core_order (created_at);
CREATE INDEX IF NOT EXISTS idx_core_order_deleted_at ON core_order (deleted_at);

-- Захиалгын мөр — бараа устсан ч хэвээр үлдэх snapshot талбаруудтай.
CREATE TABLE IF NOT EXISTS core_order_item (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id         uuid         NOT NULL REFERENCES core_order (id) ON DELETE RESTRICT,
    variant_id       uuid REFERENCES core_product_variant (id) ON DELETE RESTRICT,
    product_id       uuid REFERENCES core_product (id) ON DELETE RESTRICT,
    sku              varchar(64)  NOT NULL DEFAULT '',
    name_snapshot    varchar(300) NOT NULL DEFAULT '',
    option_snapshot  varchar(300) NOT NULL DEFAULT '',
    image_snapshot   text         NOT NULL DEFAULT '',
    unit_price       bigint       NOT NULL DEFAULT 0,
    quantity         integer      NOT NULL DEFAULT 0,
    line_total       bigint       NOT NULL DEFAULT 0,
    created_at       timestamptz,
    updated_at       timestamptz,
    deleted_at       timestamptz,
    created_user_id  uuid,
    updated_user_id  uuid,
    deleted_user_id  uuid
);
CREATE INDEX IF NOT EXISTS idx_core_order_item_order_id ON core_order_item (order_id);
CREATE INDEX IF NOT EXISTS idx_core_order_item_variant_id ON core_order_item (variant_id);
CREATE INDEX IF NOT EXISTS idx_core_order_item_deleted_at ON core_order_item (deleted_at);

-- Захиалгын төлөв солигдсон түүх (лог тул зөвхөн created_at).
CREATE TABLE IF NOT EXISTS core_order_status_history (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id        uuid         NOT NULL REFERENCES core_order (id) ON DELETE RESTRICT,
    from_status     varchar(20)  NOT NULL DEFAULT '',
    to_status       varchar(20)  NOT NULL DEFAULT '',
    actor           varchar(200) NOT NULL DEFAULT '',
    note            text         NOT NULL DEFAULT '',
    created_at      timestamptz,
    created_user_id uuid
);
CREATE INDEX IF NOT EXISTS idx_core_order_status_history_order_id ON core_order_status_history (order_id, created_at);

-- Төлбөр. provider: qpay | bank_transfer | cod. status: pending | paid | failed | refunded.
-- provider_invoice_id дээрх unique index нь QPay webhook давхар боловсруулагдахаас сэргийлнэ.
CREATE TABLE IF NOT EXISTS core_payment (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id            uuid         NOT NULL REFERENCES core_order (id) ON DELETE RESTRICT,
    provider            varchar(20)  NOT NULL DEFAULT '',
    provider_invoice_id varchar(100) NOT NULL DEFAULT '',
    amount              bigint       NOT NULL DEFAULT 0,
    status              varchar(20)  NOT NULL DEFAULT 'pending',
    paid_at             timestamptz,
    raw_payload         jsonb,
    created_at          timestamptz,
    updated_at          timestamptz,
    deleted_at          timestamptz,
    created_user_id     uuid,
    updated_user_id     uuid,
    deleted_user_id     uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_payment_provider_invoice_id ON core_payment (provider_invoice_id) WHERE provider_invoice_id <> '' AND deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_payment_order_id ON core_payment (order_id);
CREATE INDEX IF NOT EXISTS idx_core_payment_deleted_at ON core_payment (deleted_at);

COMMIT;
