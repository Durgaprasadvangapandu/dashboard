import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LogOut, ChevronDown, ChevronRight } from "lucide-react";
import { BsFillHandbagFill } from "react-icons/bs";
import { useState } from "react";

import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import Typography from "@/components/ui/typography";
import { navItems } from "@/constants/navItems";

// Define TypeScript interfaces for our navigation items
interface NavItemChild {
  title: string;
  url: string;
}

interface NavItem {
  title: string;
  url?: string;
  icon: React.ReactNode;
  children?: NavItemChild[];
}

// Define type for our dropdown state
interface OpenDropdowns {
  [key: number]: boolean;
}

export default function SidebarContent(): JSX.Element {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [openDropdowns, setOpenDropdowns] = useState<OpenDropdowns>({});

  const toggleDropdown = (index: number): void => {
    setOpenDropdowns((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  // Helper function to check if a nav item is active, handling query parameters
  const isNavItemActive = (url: string): boolean => {
    // Split the URL to separate base path and query params
    const [basePath, queryString] = url.split("?");

    // If no query string in the URL, just check the pathname
    if (!queryString) {
      return pathname === basePath;
    }

    // If there's a query string, check both pathname and query params
    if (pathname !== basePath) {
      return false;
    }

    // Parse the query string from the nav item URL
    const navItemParams = new URLSearchParams(queryString);

    // Check if all query params in the nav item match the current URL
    // Using alternative approach to avoid TypeScript iteration issues
    let allParamsMatch = true;

    // Convert to array and loop through entries using traditional loop to avoid TS errors
    const entries = Array.from(navItemParams.entries());
    for (let i = 0; i < entries.length; i++) {
      const [key, value] = entries[i];
      if (searchParams.get(key) !== value) {
        allParamsMatch = false;
        break;
      }
    }

    return allParamsMatch;
  };

  // Check if any child of a dropdown is active
  const isChildActive = (children: NavItemChild[]): boolean => {
    return children.some((child) => isNavItemActive(child.url));
  };

  return (
    <div className="h-full flex flex-col justify-between">
      <div className="py-4 px-2 flex flex-col overflow-y-auto flex-grow">
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "font-bold text-xl md:text-2xl px-3 md:px-6 gap-2 justify-start min-h-fit"
          )}
          aria-label="Go to admin dashboard"
        >
          <BsFillHandbagFill className="size-5 md:size-6 text-primary mb-1 flex-shrink-0" />
          <Typography component="span" className="truncate">
            Admin
          </Typography>
        </Link>

        <nav aria-label="Main Navigation">
          <ul className="pt-4 md:pt-6 flex flex-col gap-y-1 md:gap-y-2">
            {navItems.map((navItem: NavItem, index: number) => (
              <li key={`nav-item-${index}`}>
                {!navItem.children ? (
                  <Link
                    href={navItem.url || "#"}
                    className={cn(
                      buttonVariants({ variant: "ghost" }),
                      "relative w-full justify-start px-3 md:px-5 py-3 md:py-4 gap-x-2 md:gap-x-2.5 [&_svg]:size-5 md:[&_svg]:size-6 [&_svg]:flex-shrink-0 font-medium text-sm md:text-base",
                      navItem.url &&
                        isNavItemActive(navItem.url) &&
                        "after:content-[''] after:absolute after:top-0 after:left-0 after:h-full after:w-1 after:bg-primary after:rounded-r-lg"
                    )}
                    aria-current={
                      navItem.url && isNavItemActive(navItem.url)
                        ? "page"
                        : undefined
                    }
                  >
                    {navItem.icon}
                    <span className="truncate">{navItem.title}</span>
                  </Link>
                ) : (
                  <div>
                    <button
                      onClick={() => toggleDropdown(index)}
                      type="button"
                      className={cn(
                        buttonVariants({ variant: "ghost" }),
                        "w-full px-3 md:px-5 py-3 md:py-4 gap-x-2 md:gap-x-2.5 flex items-center justify-between font-medium text-sm md:text-base",
                        (openDropdowns[index] ||
                          isChildActive(navItem.children)) &&
                          "text-primary"
                      )}
                      aria-expanded={openDropdowns[index] ? "true" : "false"}
                    >
                      <div className="flex items-center gap-x-2 md:gap-x-2.5 [&_svg]:size-5 md:[&_svg]:size-6 [&_svg]:flex-shrink-0">
                        {navItem.icon}
                        <span className="truncate">{navItem.title}</span>
                      </div>
                      {openDropdowns[index] ? (
                        <ChevronDown className="size-4 md:size-5 flex-shrink-0" />
                      ) : (
                        <ChevronRight className="size-4 md:size-5 flex-shrink-0" />
                      )}
                    </button>
                    <ul
                      className={cn(
                        "ml-4 md:ml-8 mt-1 flex flex-col gap-1 overflow-hidden transition-all duration-300 ease-in-out",
                        openDropdowns[index] || isChildActive(navItem.children)
                          ? "max-h-96 opacity-100"
                          : "max-h-0 opacity-0"
                      )}
                    >
                      {navItem.children.map(
                        (child: NavItemChild, i: number) => (
                          <li key={`sub-nav-${i}`}>
                            <Link
                              href={child.url}
                              className={cn(
                                buttonVariants({ variant: "ghost" }),
                                "w-full justify-start px-3 md:px-5 py-1.5 md:py-2 text-xs md:text-sm font-normal truncate",
                                isNavItemActive(child.url) &&
                                  "bg-muted text-primary font-semibold"
                              )}
                              aria-current={
                                isNavItemActive(child.url) ? "page" : undefined
                              }
                            >
                              <span className="truncate">{child.title}</span>
                            </Link>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="px-3 md:px-6 py-3 md:py-4 border-t">
        <form action="/auth/sign-out" method="post">
          <Button
            type="submit"
            className="w-full py-2 md:py-3 text-sm md:text-base whitespace-nowrap"
          >
            <LogOut className="size-5 md:size-6 mr-2 md:mr-3 flex-shrink-0" />
            Log out
          </Button>
        </form>
      </div>
    </div>
  );
}
