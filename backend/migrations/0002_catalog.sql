-- Каталог: ангилал, бараа, барааны зураг, сонголт (Хэмжээ/Өнгө) ба хувилбар (variant).
-- Үнэ нь variant дээр байна; core_product.base_price нь зөвхөн жагсаалтын "эхлэх үнэ".
-- Орчуулагдах текст бүр тусдаа *_translation хүснэгтэд (locale = 'mn' | 'en').
BEGIN;

-- Ангилал — өөрөө өөр рүүгээ заасан мод бүтэц (parent_id).
CREATE TABLE IF NOT EXISTS core_category (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug            varchar(160) NOT NULL,
    parent_id       uuid REFERENCES core_category (id) ON DELETE RESTRICT,
    sort_order      integer      NOT NULL DEFAULT 0,
    is_hidden       boolean      NOT NULL DEFAULT false,
    image_url       text         NOT NULL DEFAULT '',
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_category_slug ON core_category (slug) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_category_parent_id ON core_category (parent_id);
CREATE INDEX IF NOT EXISTS idx_core_category_deleted_at ON core_category (deleted_at);

-- Ангиллын орчуулга.
CREATE TABLE IF NOT EXISTS core_category_translation (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id     uuid         NOT NULL REFERENCES core_category (id) ON DELETE RESTRICT,
    locale          varchar(5)   NOT NULL,
    name            varchar(200) NOT NULL,
    description     text         NOT NULL DEFAULT '',
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_category_translation ON core_category_translation (category_id, locale) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_category_translation_deleted_at ON core_category_translation (deleted_at);

-- Бараа. status: draft | active | archived. Мөнгөн дүн бүхэл төгрөгөөр (bigint).
CREATE TABLE IF NOT EXISTS core_product (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug             varchar(160) NOT NULL,
    category_id      uuid REFERENCES core_category (id) ON DELETE RESTRICT,
    brand            varchar(120) NOT NULL DEFAULT '',
    status           varchar(20)  NOT NULL DEFAULT 'draft',
    base_price       bigint       NOT NULL DEFAULT 0,
    compare_at_price bigint       NOT NULL DEFAULT 0,
    is_featured      boolean      NOT NULL DEFAULT false,
    created_at       timestamptz,
    updated_at       timestamptz,
    deleted_at       timestamptz,
    created_user_id  uuid,
    updated_user_id  uuid,
    deleted_user_id  uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_product_slug ON core_product (slug) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_product_category_id ON core_product (category_id);
CREATE INDEX IF NOT EXISTS idx_core_product_status ON core_product (status);
CREATE INDEX IF NOT EXISTS idx_core_product_deleted_at ON core_product (deleted_at);

-- Барааны орчуулга.
CREATE TABLE IF NOT EXISTS core_product_translation (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      uuid         NOT NULL REFERENCES core_product (id) ON DELETE RESTRICT,
    locale          varchar(5)   NOT NULL,
    name            varchar(300) NOT NULL,
    description     text         NOT NULL DEFAULT '',
    care_info       text         NOT NULL DEFAULT '',
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_product_translation ON core_product_translation (product_id, locale) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_product_translation_deleted_at ON core_product_translation (deleted_at);

-- Барааны сонголт (Хэмжээ, Өнгө ...).
CREATE TABLE IF NOT EXISTS core_product_option (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      uuid         NOT NULL REFERENCES core_product (id) ON DELETE RESTRICT,
    name            varchar(100) NOT NULL,
    sort_order      integer      NOT NULL DEFAULT 0,
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_product_option ON core_product_option (product_id, name) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_product_option_deleted_at ON core_product_option (deleted_at);

-- Сонголтын утга (XL, Хар ...). hex нь зөвхөн өнгөний сонголтод.
CREATE TABLE IF NOT EXISTS core_product_option_value (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    option_id       uuid         NOT NULL REFERENCES core_product_option (id) ON DELETE RESTRICT,
    value           varchar(100) NOT NULL,
    hex             varchar(7)   NOT NULL DEFAULT '',
    sort_order      integer      NOT NULL DEFAULT 0,
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_product_option_value ON core_product_option_value (option_id, value) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_product_option_value_deleted_at ON core_product_option_value (deleted_at);

-- Барааны хувилбар — бодит зарагдах нэгж. Үнэ, SKU, жин энд.
CREATE TABLE IF NOT EXISTS core_product_variant (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id       uuid        NOT NULL REFERENCES core_product (id) ON DELETE RESTRICT,
    sku              varchar(64) NOT NULL,
    price            bigint      NOT NULL DEFAULT 0,
    compare_at_price bigint      NOT NULL DEFAULT 0,
    barcode          varchar(64) NOT NULL DEFAULT '',
    weight_gram      integer     NOT NULL DEFAULT 0,
    is_disabled      boolean     NOT NULL DEFAULT false,
    sort_order       integer     NOT NULL DEFAULT 0,
    created_at       timestamptz,
    updated_at       timestamptz,
    deleted_at       timestamptz,
    created_user_id  uuid,
    updated_user_id  uuid,
    deleted_user_id  uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_product_variant_sku ON core_product_variant (sku) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_product_variant_product_id ON core_product_variant (product_id);
CREATE INDEX IF NOT EXISTS idx_core_product_variant_deleted_at ON core_product_variant (deleted_at);

-- Хувилбар ↔ сонголтын утгын холбоос (цэвэр холбоос тул updated/deleted талбаргүй).
CREATE TABLE IF NOT EXISTS core_variant_option_value (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id      uuid NOT NULL REFERENCES core_product_variant (id) ON DELETE RESTRICT,
    option_value_id uuid NOT NULL REFERENCES core_product_option_value (id) ON DELETE RESTRICT,
    created_at      timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_variant_option_value ON core_variant_option_value (variant_id, option_value_id);
CREATE INDEX IF NOT EXISTS idx_core_variant_option_value_option_value_id ON core_variant_option_value (option_value_id);

-- Барааны зураг. variant_id бөглөвөл тухайн хувилбарын зураг (өнгө солиход солигдоно).
CREATE TABLE IF NOT EXISTS core_product_image (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      uuid         NOT NULL REFERENCES core_product (id) ON DELETE RESTRICT,
    variant_id      uuid REFERENCES core_product_variant (id) ON DELETE RESTRICT,
    url             text         NOT NULL,
    alt             varchar(300) NOT NULL DEFAULT '',
    sort_order      integer      NOT NULL DEFAULT 0,
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE INDEX IF NOT EXISTS idx_core_product_image_product_id ON core_product_image (product_id);
CREATE INDEX IF NOT EXISTS idx_core_product_image_variant_id ON core_product_image (variant_id);
CREATE INDEX IF NOT EXISTS idx_core_product_image_deleted_at ON core_product_image (deleted_at);

COMMIT;
