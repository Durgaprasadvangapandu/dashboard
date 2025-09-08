import { Order } from "./order";

export type User = {
  _id: string;
  name: string;
  email: string;
  role: string;
  phoneNumber: string;
  profilePicture: string;
  bio: string;
  location: Address;
  provider: string;
  sellerRequest: boolean;
  isEmailVerified: boolean;
  isPhoneNumberVerified: boolean;
  isMember: boolean;
  followers: User[];
  follow: User[];
  socialMedia: {
    instagram: string;
    linkedIn: string;
    facebook: string;
    twitter: string;
    youtube: string;
  };
  cart: Cart;
  orders: Order[];
  productsSold: Order[];
  rating: number;
  review: Review[];
  lastActive: Date;
  dob: Date;
  createdAt: string;
  updatedAt: string;
};

export type Address = {
  user: User;
  fullName: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  tupe: string;
  deafult: boolean;
  createdAt: Date;
  updatedAt: Date;
  _id: string;
};

export type Review = {
  _id: string;
  reviewer: User;
  reviewed: User;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
};
