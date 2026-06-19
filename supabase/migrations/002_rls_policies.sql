-- ============================================================
-- ASSET MANAGEMENT SYSTEM — Row Level Security Policies
-- Run this AFTER 001_initial_schema.sql
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qr_codes        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs   ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- PROFILES
-- ============================================================

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Admins can see all profiles in their org
CREATE POLICY "Admins can view org profiles"
  ON public.profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin', 'super_admin')
        AND (p.org_id = profiles.org_id OR p.role = 'super_admin')
    )
  );

-- ============================================================
-- ORGANIZATIONS
-- ============================================================

CREATE POLICY "Admins can view own org"
  ON public.organizations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND (p.org_id = organizations.id OR p.role = 'super_admin')
    )
  );

CREATE POLICY "Super admin can manage all orgs"
  ON public.organizations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'super_admin'
    )
  );

CREATE POLICY "Admins can update own org"
  ON public.organizations FOR UPDATE
  USING (admin_id = auth.uid());

-- ============================================================
-- ROOMS
-- ============================================================

CREATE POLICY "Users can view own rooms"
  ON public.rooms FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create rooms"
  ON public.rooms FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own rooms"
  ON public.rooms FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own rooms"
  ON public.rooms FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view org rooms"
  ON public.rooms FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.profiles owner ON owner.id = rooms.user_id
      WHERE p.id = auth.uid()
        AND p.role IN ('admin', 'super_admin')
        AND (p.org_id = owner.org_id OR p.role = 'super_admin')
    )
  );

-- ============================================================
-- ITEMS
-- ============================================================

CREATE POLICY "Users can view own items"
  ON public.items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create items"
  ON public.items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own items"
  ON public.items FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own items"
  ON public.items FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view org items"
  ON public.items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.profiles owner ON owner.id = items.user_id
      WHERE p.id = auth.uid()
        AND p.role IN ('admin', 'super_admin')
        AND (p.org_id = owner.org_id OR p.role = 'super_admin')
    )
  );

-- ============================================================
-- QR CODES — public read so anyone can scan
-- ============================================================

CREATE POLICY "QR codes are publicly readable"
  ON public.qr_codes FOR SELECT
  USING (true);

CREATE POLICY "Users can create QR for own items"
  ON public.qr_codes FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.items i
      WHERE i.id = qr_codes.item_id AND i.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete QR for own items"
  ON public.qr_codes FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.items i
      WHERE i.id = qr_codes.item_id AND i.user_id = auth.uid()
    )
  );

-- ============================================================
-- ITEM CATEGORIES
-- ============================================================

CREATE POLICY "Anyone can view default categories"
  ON public.item_categories FOR SELECT
  USING (is_default = true OR auth.uid() = user_id);

CREATE POLICY "Users can create custom categories"
  ON public.item_categories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own categories"
  ON public.item_categories FOR DELETE
  USING (auth.uid() = user_id AND is_default = false);

-- ============================================================
-- MAINTENANCE LOGS
-- ============================================================

CREATE POLICY "Users can view logs for own items"
  ON public.maintenance_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.items i
      WHERE i.id = maintenance_logs.item_id AND i.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can add logs to own items"
  ON public.maintenance_logs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.items i
      WHERE i.id = maintenance_logs.item_id AND i.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own logs"
  ON public.maintenance_logs FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.items i
      WHERE i.id = maintenance_logs.item_id AND i.user_id = auth.uid()
    )
  );

-- ============================================================
-- NOTIFICATIONS
-- ============================================================

CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can mark notifications as read"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================================================
-- ACTIVITY LOGS
-- ============================================================

CREATE POLICY "Users can view own activity"
  ON public.activity_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view org activity"
  ON public.activity_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role IN ('admin', 'super_admin')
    )
  );
