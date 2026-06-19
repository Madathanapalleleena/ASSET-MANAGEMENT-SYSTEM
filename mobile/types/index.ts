export type UserRole = 'super_admin' | 'admin' | 'user'
export type ItemCondition = 'good' | 'needs_repair' | 'damaged'
export type NotificationType = 'warranty' | 'info' | 'alert' | 'billing'
export type SubscriptionPlan = 'basic' | 'pro' | 'enterprise'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: UserRole
  org_id: string | null
  created_at: string
  updated_at: string
}

export interface Organization {
  id: string
  name: string
  logo_url: string | null
  plan: SubscriptionPlan
  admin_id: string
  stripe_customer_id: string | null
  plan_expires_at: string | null
  created_at: string
}

export interface Room {
  id: string
  name: string
  icon: string
  color: string
  user_id: string
  org_id: string | null
  created_at: string
  updated_at: string
  item_count?: number
}

export interface ItemCategory {
  id: string
  name: string
  is_default: boolean
}

export interface Item {
  id: string
  name: string
  asset_code: string
  room_id: string
  user_id: string
  category_id: string | null
  purchase_date: string | null
  warranty_date: string | null
  location: string | null
  condition: ItemCondition
  purchase_price: number | null
  vendor_name: string | null
  vendor_contact: string | null
  photo_url: string | null
  receipt_url: string | null
  notes: string | null
  created_at: string
  updated_at: string
  category?: ItemCategory
  room?: Room
}

export interface QRCode {
  id: string
  item_id: string
  qr_url: string
  created_at: string
}

export interface MaintenanceLog {
  id: string
  item_id: string
  note: string
  cost: number | null
  date: string
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: NotificationType
  read: boolean
  item_id: string | null
  created_at: string
}
