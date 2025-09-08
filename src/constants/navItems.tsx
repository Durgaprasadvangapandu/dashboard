import { MdOutlineDashboard } from "react-icons/md";
import { LuUsers } from "react-icons/lu";
import { TbTruckDelivery } from "react-icons/tb";
import { RiCoupon2Line } from "react-icons/ri";
import { TbSettings } from "react-icons/tb";
import { TbTag } from "react-icons/tb";
import { TbBriefcase } from "react-icons/tb";
import { TbShoppingCartCheck } from "react-icons/tb";
import { TbShoppingCartCog } from "react-icons/tb";
import { FaRegImages } from "react-icons/fa";
import { FaUserCog } from "react-icons/fa";
import { TbMoneybag } from "react-icons/tb";
import { TbReceipt } from "react-icons/tb";
import { FaShieldAlt } from "react-icons/fa";

export const navItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: <MdOutlineDashboard />,
  },
  {
    title: "Products",
    url: "/products",
    icon: <TbShoppingCartCheck />,
  },
  {
    title: "Product Approval",
    url: "/product-approve",
    icon: <TbShoppingCartCog />,
  },
  // {
  //   title: "Categories",
  //   url: "/categories",
  //   icon: <TbTag />,
  // },
  {
    title: "Users",
    icon: <LuUsers />,
    children: [
      {
        title: "All",
        url: "/users",
      },
      {
        title: "Admin",
        url: "/users?role=admin",
      },
      {
        title: "Buyer",
        url: "/users?role=buyer",
      },
      {
        title: "Seller",
        url: "/users?role=seller",
      },
    ],
  },
  {
    title: "Seller's Request",
    url: "/seller-request",
    icon: <FaUserCog />,
  },
  {
    title: "Orders",
    url: "/orders",
    icon: <TbTruckDelivery />,
  },
  {
    title: "Authentication",
    url: "/authentication",
    icon: <FaShieldAlt />,
  },
  {
    title: "Coupons",
    url: "/coupons",
    icon: <RiCoupon2Line />,
  },
  // {
  //   title: "Staff",
  //   url: "/staff",
  //   icon: <TbBriefcase />,
  // },
  {
    title: "Banner",
    url: "/banner",
    icon: <FaRegImages />,
  },
  {
    title: "Payout",
    url: "/payout",
    icon: <TbMoneybag />,
  },
  {
    title: "Transactions",
    url: "/transactions",
    icon: <TbReceipt />,
  },
  // {
  //   title: "Settings",
  //   url: "/settings",
  //   icon: <TbSettings />,
  // },
];
