export type CategoryId = string;

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  image: string;
}

export type VariantType = "size" | "color";

export interface ProductVariant {
  id: string;
  type: VariantType;
  label: string;
  colorHex?: string | undefined;
  price?: number | undefined;
  image?: string | undefined;
  stock: number;
  available: boolean;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  brandId?: string | undefined;
  subcategoryId?: string | undefined;
  category: CategoryId;
  price: number;
  oldPrice?: number | undefined;
  costPrice?: number | undefined;
  sku?: string | undefined;
  barcode?: string | undefined;
  stock?: number | undefined;
  rating: number;
  reviewsCount: number;
  image: string;
  images: string[];
  description: string;
  notes: string[];
  size: string;
  ingredients?: string | undefined;
  usage?: string | undefined;
  inStock: boolean;
  isNew?: boolean | undefined;
  isBestSeller?: boolean | undefined;
  isFeatured?: boolean | undefined;
  isActive?: boolean | undefined;
  variants?: ProductVariant[] | undefined;
}

export interface CartItem {
  productId: string;
  quantity: number;
  variantId?: string | undefined;
}

export interface OrderDetails {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  payment: "cod" | "card";
  notes?: string | undefined;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | undefined;
}
