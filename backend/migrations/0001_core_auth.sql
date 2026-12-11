-- Нэвтрэлт ба эрхийн суурь хүснэгтүүд: ажилтан (core_user), эрх (core_permission),
-- дүр (core_role), тэдгээрийн холбоос, мөн бүх өөрчлөлтийн аудит лог (core_module_log).
-- gen_random_uuid() ашиглах тул pgcrypto өргөтгөлийг эхэлж үүсгэнэ.
BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Ажилтан — админ панелд нэвтэрдэг хүн.
CREATE TABLE IF NOT EXISTS core_user (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    username        text    NOT NULL,
    password_hash   text    NOT NULL,
    initials        text    NOT NULL DEFAULT '',
    name            text    NOT NULL DEFAULT '',
    active          boolean NOT NULL DEFAULT false,
    position        integer NOT NULL DEFAULT 0,
    last_login_at   timestamptz,
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_user_username ON core_user (username) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_user_deleted_at ON core_user (deleted_at);

-- Эрх — frontend цэс (type='portal') эсвэл API үйлдэл (type='api'). Key нь <entity>.<үйлдэл>.
CREATE TABLE IF NOT EXISTS core_permission (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    key              text    NOT NULL,
    name             text    NOT NULL,
    name_zh          text    NOT NULL DEFAULT '',
    type             text    NOT NULL DEFAULT 'portal',
    permission_group text    NOT NULL DEFAULT '',
    path             text    NOT NULL DEFAULT '',
    sort_order       integer NOT NULL DEFAULT 0,
    created_at       timestamptz,
    updated_at       timestamptz,
    deleted_at       timestamptz,
    created_user_id  uuid,
    updated_user_id  uuid,
    deleted_user_id  uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_permission_key ON core_permission (key) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_permission_deleted_at ON core_permission (deleted_at);

-- Дүр — эрхийн багц. Builtin дүр (Administrator) бүх эрхтэй, засагдахгүй.
CREATE TABLE IF NOT EXISTS core_role (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    key             text    NOT NULL,
    label           text    NOT NULL,
    name_zh         text    NOT NULL DEFAULT '',
    builtin         boolean NOT NULL DEFAULT false,
    role_group      text    NOT NULL DEFAULT 'RTL',
    side            text    NOT NULL DEFAULT 'RTL',
    suffix          text    NOT NULL DEFAULT '',
    position        integer NOT NULL DEFAULT 0,
    created_at      timestamptz,
    updated_at      timestamptz,
    deleted_at      timestamptz,
    created_user_id uuid,
    updated_user_id uuid,
    deleted_user_id uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_role_key ON core_role (key) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_core_role_deleted_at ON core_role (deleted_at);

-- Дүр ↔ эрхийн холбоос (цэвэр холбоос тул updated/deleted талбаргүй).
CREATE TABLE IF NOT EXISTS core_role_permission (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id       uuid NOT NULL REFERENCES core_role (id) ON DELETE RESTRICT,
    permission_id uuid NOT NULL REFERENCES core_permission (id) ON DELETE RESTRICT,
    created_at    timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_role_permission ON core_role_permission (role_id, permission_id);
CREATE INDEX IF NOT EXISTS idx_core_role_permission_permission_id ON core_role_permission (permission_id);

-- Ажилтан ↔ дүрийн холбоос.
CREATE TABLE IF NOT EXISTS core_user_role (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    uuid    NOT NULL REFERENCES core_user (id) ON DELETE RESTRICT,
    role_id    uuid    NOT NULL REFERENCES core_role (id) ON DELETE RESTRICT,
    position   integer NOT NULL DEFAULT 0,
    created_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_core_user_role ON core_user_role (user_id, role_id);
CREATE INDEX IF NOT EXISTS idx_core_user_role_role_id ON core_user_role (role_id);

-- Аудит лог — create/update/delete бүрийн өмнөх ба дараах утга (лог тул зөвхөн created_at).
CREATE TABLE IF NOT EXISTS core_module_log (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    module      text NOT NULL,
    action      text NOT NULL,
    record_id   text NOT NULL DEFAULT '',
    record_name text NOT NULL DEFAULT '',
    old_value   jsonb,
    new_value   jsonb,
    user_id     uuid,
    created_at  timestamptz
);
CREATE INDEX IF NOT EXISTS idx_core_module_log_module ON core_module_log (module, record_id);
CREATE INDEX IF NOT EXISTS idx_core_module_log_created_at ON core_module_log (created_at);

COMMIT;
