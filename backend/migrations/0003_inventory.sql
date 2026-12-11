-- Агуулах ба үлдэгдэл. Боломжит үлдэгдэл = quantity - reserved_quantity.
-- Үлдэгдлийн өөрчлөлт бүр core_inventory_movement дээр мөр үлдээнэ —
-- хэзээ, яагаад, ямар баримтаар өөрчлөгдсөн нь мөрдөгдөнө.
BEGIN;

-- Агуулах. is_default нь анхдагчаар сонгогдох агуулах (нэг л байх ёстой).
CREATE TABLE IF NOT EXISTS core_warehouse (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code            varchar(50)  NOT NULL,
    name            varchar(200) NOT NULL,
    address         text         NOT NULL DEFAULT '',
    is_default      boolean      NOT NULL DEFAULT false,
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_warehouse_code ON core_warehouse (code) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_warehouse_deleted_at ON core_warehouse (deleted_at);

-- Хувилбар тус бүрийн агуулах дахь үлдэгдэл.
CREATE TABLE IF NOT EXISTS core_inventory (
    id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id         uuid    NOT NULL REFERENCES core_product_variant (id) ON DELETE RESTRICT,
    warehouse_id       uuid    NOT NULL REFERENCES core_warehouse (id) ON DELETE RESTRICT,
    quantity           integer NOT NULL DEFAULT 0,
    reserved_quantity  integer NOT NULL DEFAULT 0,
    created_at         timestamptz,
    updated_at         timestamptz,
    deleted_at         timestamptz,
    created_user_id    uuid,
    updated_user_id    uuid,
    deleted_user_id    uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_inventory_variant_warehouse ON core_inventory (variant_id, warehouse_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_inventory_warehouse_id ON core_inventory (warehouse_id);
CREATE INDEX IF NOT EXISTS idx_core_inventory_deleted_at ON core_inventory (deleted_at);

-- Үлдэгдлийн хөдөлгөөн (лог тул зөвхөн created_at).
-- reason: purchase | adjust | reserve | release | sale | return | cancel
-- reference_id: холбогдох баримтын id (ихэвчлэн core_order.id).
CREATE TABLE IF NOT EXISTS core_inventory_movement (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id      uuid        NOT NULL REFERENCES core_product_variant (id) ON DELETE RESTRICT,
    warehouse_id    uuid        NOT NULL REFERENCES core_warehouse (id) ON DELETE RESTRICT,
    delta           integer     NOT NULL DEFAULT 0,
    reserved_delta  integer     NOT NULL DEFAULT 0,
    reason          varchar(40) NOT NULL DEFAULT '',
    reference_id    uuid,
    note            text        NOT NULL DEFAULT '',
    created_at      timestamptz,
    created_user_id uuid
);
CREATE INDEX IF NOT EXISTS idx_core_inventory_movement_variant_id ON core_inventory_movement (variant_id, created_at);
CREATE INDEX IF NOT EXISTS idx_core_inventory_movement_reference_id ON core_inventory_movement (reference_id);

COMMIT;
