-- ============================================================
-- ASSET MANAGEMENT SYSTEM — Initial Schema
-- Run this in Supabase SQL Editor
-- ============================================================

-- Profiles (extends Supabase built-in auth.users)
CREATE TABLE public.profiles (
  id          UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email       TEXT NOT NULL,
  full_name   TEXT,
  avatar_url  TEXT,
  role        TEXT NOT NULL DEFAULT 'user'
                CHECK (role IN ('super_admin', 'admin', 'user')),
  org_id      UUID,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Organizations
CREATE TABLE public.organizations (
  id                     UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name                   TEXT NOT NULL,
  logo_url               TEXT,
  plan                   TEXT NOT NULL DEFAULT 'basic'
                           CHECK (plan IN ('basic', 'pro', 'enterprise')),
  admin_id               UUID REFERENCES public.profiles(id),
  stripe_customer_id     TEXT,
  stripe_subscription_id TEXT,
  plan_expires_at        TIMESTAMPTZ,
  created_at             TIMESTAMPTZ DEFAULT NOW(),
  updated_at             TIMESTAMPTZ DEFAULT NOW()
);

-- Add org foreign key to profiles
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_org_id_fkey
  FOREIGN KEY (org_id) REFERENCES public.organizations(id) ON DELETE SET NULL;

-- Rooms
CREATE TABLE public.rooms (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name       TEXT NOT NULL,
  icon       TEXT DEFAULT '🏠',
  color      TEXT DEFAULT '#6366f1',
  user_id    UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  org_id     UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Item categories
CREATE TABLE public.item_categories (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name       TEXT NOT NULL,
  user_id    UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Items
CREATE TABLE public.items (
  id             UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name           TEXT NOT NULL,
  asset_code     TEXT UNIQUE NOT NULL,
  room_id        UUID REFERENCES public.rooms(id) ON DELETE CASCADE NOT NULL,
  user_id        UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  category_id    UUID REFERENCES public.item_categories(id) ON DELETE SET NULL,
  purchase_date  DATE,
  warranty_date  DATE,
  location       TEXT,
  condition      TEXT DEFAULT 'good'
                   CHECK (condition IN ('good', 'needs_repair', 'damaged')),
  purchase_price DECIMAL(10, 2),
  vendor_name    TEXT,
  vendor_contact TEXT,
  photo_url      TEXT,
  receipt_url    TEXT,
  notes          TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- QR Codes (one per item)
CREATE TABLE public.qr_codes (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  item_id    UUID REFERENCES public.items(id) ON DELETE CASCADE NOT NULL UNIQUE,
  qr_url     TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Maintenance logs
CREATE TABLE public.maintenance_logs (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  item_id    UUID REFERENCES public.items(id) ON DELETE CASCADE NOT NULL,
  note       TEXT NOT NULL,
  cost       DECIMAL(10, 2),
  date       DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications
CREATE TABLE public.notifications (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title      TEXT NOT NULL,
  message    TEXT NOT NULL,
  type       TEXT DEFAULT 'info'
               CHECK (type IN ('warranty', 'info', 'alert', 'billing')),
  read       BOOLEAN DEFAULT FALSE,
  item_id    UUID REFERENCES public.items(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activity logs (admin audit trail)
CREATE TABLE public.activity_logs (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  action        TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id   UUID,
  details       JSONB,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- DEFAULT DATA
-- ============================================================

INSERT INTO public.item_categories (name, is_default) VALUES
  ('Electrical', TRUE),
  ('Non-Electrical', TRUE),
  ('Furniture', TRUE),
  ('Appliance', TRUE),
  ('Electronics', TRUE),
  ('Clothing', TRUE),
  ('Tools', TRUE),
  ('Other', TRUE);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-create profile when a user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'user')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updated_at column
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_rooms_updated_at
  BEFORE UPDATE ON public.rooms
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_items_updated_at
  BEFORE UPDATE ON public.items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_organizations_updated_at
  BEFORE UPDATE ON public.organizations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Generate asset code like KIT-001, BED-003
CREATE OR REPLACE FUNCTION public.generate_asset_code(room_name TEXT)
RETURNS TEXT AS $$
DECLARE
  prefix       TEXT;
  sequence_num INTEGER;
BEGIN
  prefix := UPPER(SUBSTRING(REGEXP_REPLACE(room_name, '[^a-zA-Z]', '', 'g'), 1, 3));
  SELECT COUNT(*) + 1 INTO sequence_num
    FROM public.items WHERE asset_code LIKE prefix || '-%';
  RETURN prefix || '-' || LPAD(sequence_num::TEXT, 3, '0');
END;
$$ LANGUAGE plpgsql;
