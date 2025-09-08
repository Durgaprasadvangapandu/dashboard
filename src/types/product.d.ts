// import { Category } from "./category";
// import { Brand } from "./brand";
// import { ProductCondition } from "./product-condition";
// import { ProductColor } from "./product-color";
// import { Review } from "./review";
// import { User } from "./user";

export type Product = {
  _id: string;
  name: string;
  price: number;
  brand: Brand;
  condition: ProductCondition;
  sizes: string;
  measurements: string;
  material: string[];
  colors: ProductColor[];
  images: string[];
  video: string;
  categories: Category[];
  description: string;
  seller: User;
  isArchived: boolean;
  views: number;
  interested: number;
  reviews: Review[];
  isLuxe: boolean;
  isWedding: boolean;
  createdAt: string;
  updatedAt: string;
  status: string;
};

// You'll need these related interfaces if you don't have them already
export interface Brand {
  _id: string;
  name: string;
}

export interface ProductCondition {
  _id: string;
  name: string;
}

export interface ProductColor {
  _id: string;
  name: string;
  hexCode: string;
}

export interface Review {
  _id: string;
  rating: number;
  comment: string;
  user: User;
  createdAt: string;
}

export interface User {
  _id: string;
  name: string;
  location?: string;
}

export const ProductBadgeVariants = {
  selling: "default",
  "out-of-stock": "destructive",
};
