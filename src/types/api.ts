export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta: {
    request_id?: string;
    page?: number;
    limit?: number;
    total?: number;
  };
}

export interface ApiUser {
  id: string;
  email: string | null;
  phone: string | null;
  email_verified: boolean;
  phone_verified: boolean;
  is_verified_seller: boolean;
  is_verified_business: boolean;
  two_factor_enabled: boolean;
  status: string;
  roles: string[];
  full_name: string;
  avatar_url: string | null;
  preferred_lang: "bn" | "en";
  bio?: string | null;
  notification_prefs?: Record<string, boolean>;
  privacy_settings?: Record<string, boolean>;
}

export interface PublicSeller {
  id: string;
  full_name: string;
  avatar_url: string | null;
  bio: string | null;
  phone_verified: boolean;
  is_verified_seller: boolean;
  is_verified_business: boolean;
  member_since: string;
  followers_count: number;
  response_rate: number | null;
  avg_response_seconds: number | null;
}

export interface LocationItem {
  id: string;
  slug: string;
  name_en: string;
  name_bn: string;
  lat: number | null;
  lon: number | null;
}

export interface CategoryItem {
  id: string;
  parent_id: string | null;
  slug: string;
  name_en: string;
  name_bn: string;
  icon: string | null;
  free_ad_limit: number;
  default_expiry_days: number;
  allowed_conditions: string[];
  requires_approval: boolean;
  is_active: boolean;
  is_regulated: boolean;
  children?: CategoryItem[];
}

export interface CategoryAttribute {
  id: string;
  code: string;
  label_en: string;
  label_bn: string;
  field_type: "text" | "number" | "select" | "multiselect" | "boolean" | "date";
  is_required: boolean;
  is_filterable: boolean;
  options: { value: string; label_en: string; label_bn: string }[];
}

export interface MediaAsset {
  id: string;
  owner_id: string;
  mime_type: string;
  size_bytes: number;
  width: number;
  height: number;
  public_url: string;
  thumb_url: string;
  phash: string;
}

export interface ListingImage {
  id: string;
  media_id: string;
  url: string;
  thumb_url: string;
  sort_order: number;
  is_cover: boolean;
}

export interface ListingItem {
  id: string;
  seller_id: string;
  category_id: string;
  slug: string;
  title: string;
  description: string;
  price_bdt: number | null;
  price_type: "fixed" | "negotiable" | "contact";
  condition: "new" | "used" | "refurbished" | "na";
  status: string;
  brand: string | null;
  model: string | null;
  delivery_available: boolean;
  show_phone: boolean;
  preferred_contact: string;
  is_sponsored: boolean;
  views_count: number;
  favorites_count: number;
  phone_reveals_count: number;
  seo_robots: string;
  attributes: Record<string, unknown>;
  images: ListingImage[];
  location: {
    division_id: string;
    district_id: string;
    upazila_id: string;
    area_id: string;
    public_area_label: string;
    lat: number;
    lon: number;
  } | null;
  distance_km?: number;
  published_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SavedSearchItem {
  id: string;
  label: string;
  query_params: Record<string, string>;
  created_at: string;
}
