"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  ShoppingBag,
  Sparkles,
  User,
  Menu,
  X,
  LogOut,
  Package,
  ChevronDown,
  Search,
  LayoutDashboard,
  Grid2X2,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartItemCount } from "@/features/cart/hooks/use-cart";
import { useLogoutMutation } from "@/features/auth/hooks/use-auth-mutations";
import { getCategories } from "@/lib/api/categories";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Explore" },
];

export const GlassNavbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const mounted = useHasMounted();

  const wishlistCount = useWishlistStore((s) => s.ids.length);
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const cartCount = useCartItemCount();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const userDropdownRef = useRef<HTMLDivElement>(null);
  const categoriesDropdownRef = useRef<HTMLDivElement>(null);

  const isLoggedIn = mounted && Boolean(user && accessToken);
  const displayWishlistCount = mounted ? wishlistCount : 0;
  const displayCartCount = mounted ? cartCount : 0;

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
  });
  const categories = categoriesData?.data ?? [];

  const { mutate: executeLogout, isPending: isLoggingOut } = useLogoutMutation({
    onSuccess: () => {
      setIsUserMenuOpen(false);
      setIsMobileMenuOpen(false);
      router.push("/login");
    },
  });

  // Close menus on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (userDropdownRef.current && !userDropdownRef.current.contains(target)) {
        setIsUserMenuOpen(false);
      }
      if (
        categoriesDropdownRef.current &&
        !categoriesDropdownRef.current.contains(target)
      ) {
        setIsCategoriesOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsUserMenuOpen(false);
        setIsCategoriesOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    setIsMobileMenuOpen(false);
    setIsCategoriesOpen(false);
    if (trimmed) {
      router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
  };

  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  const dashboardHref =
    user?.role === "ADMIN"
      ? "/admin/dashboard"
      : user?.role === "VENDOR"
      ? "/vendor/dashboard"
      : "/orders";

  const dashboardLabel =
    user?.role === "ADMIN"
      ? "Admin Dashboard"
      : user?.role === "VENDOR"
      ? "Vendor Dashboard"
      : "My Orders";

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-2xl shadow-sm shadow-black/20">
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
        >
          {/* LOGO + DESKTOP NAV */}
          <div className="flex items-center gap-4 lg:gap-6">
            <Link
              href="/"
              className="group flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-fuchsia-500 shadow-lg shadow-indigo-500/20 transition-transform group-hover:scale-105">
                <Sparkles className="h-4 w-4 text-white" aria-hidden="true" />
              </div>
              <span className="text-lg font-bold tracking-tight text-white">
                AuraMarket
              </span>
            </Link>

            <div className="hidden items-center gap-1 md:flex">
              {navLinks.map((link) => {
                const active =
                  pathname === link.href ||
                  (link.href !== "/" && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
                      active
                        ? "bg-white/10 text-white"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}

              {/* Categories Dropdown */}
              <div className="relative" ref={categoriesDropdownRef}>
                <button
                  type="button"
                  aria-expanded={isCategoriesOpen}
                  aria-haspopup="menu"
                  onClick={() => setIsCategoriesOpen((prev) => !prev)}
                  className={cn(
                    "flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
                    isCategoriesOpen
                      ? "bg-white/10 text-white"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <span>Categories</span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-slate-400 transition-transform",
                      isCategoriesOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {isCategoriesOpen && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-0 mt-2 w-64 rounded-2xl border border-white/10 bg-slate-900/95 p-2 shadow-2xl backdrop-blur-xl"
                    >
                      <Link
                        role="menuitem"
                        href="/products"
                        onClick={() => setIsCategoriesOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-indigo-300 transition-colors hover:bg-white/5 hover:text-white"
                      >
                        <Grid2X2 className="h-4 w-4" aria-hidden="true" />
                        <span>All Categories</span>
                      </Link>
                      <div className="my-1.5 h-px bg-white/10" />
                      {categories.length === 0 ? (
                        <p className="px-3 py-2 text-xs text-slate-500">
                          No categories available
                        </p>
                      ) : (
                        <div className="max-h-72 space-y-0.5 overflow-y-auto custom-scrollbar">
                          {categories.map((cat) => (
                            <Link
                              key={cat.id}
                              role="menuitem"
                              href={`/products?categoryId=${encodeURIComponent(cat.id)}`}
                              onClick={() => setIsCategoriesOpen(false)}
                              className="block truncate rounded-xl px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
                            >
                              {cat.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* SEARCH BAR (Desktop & Tablet) */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="hidden flex-1 max-w-md md:flex"
          >
            <div className="relative w-full">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search products"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products, brands…"
                className="h-10 w-full rounded-full border border-white/10 bg-slate-900/70 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
          </form>

          {/* RIGHT ACTIONS */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Wishlist */}
            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
              asChild
            >
              <Link
                href="/wishlist"
                aria-label={`Wishlist (${displayWishlistCount} items)`}
              >
                <Heart className="h-[18px] w-[18px]" aria-hidden="true" />
                {displayWishlistCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-fuchsia-500 px-1 text-[10px] font-bold text-white ring-2 ring-slate-950">
                    {displayWishlistCount}
                  </span>
                )}
              </Link>
            </Button>

            {/* Cart */}
            {(!isLoggedIn || user?.role === "CUSTOMER") && (
              <Button
                variant="ghost"
                size="icon"
                className="relative rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
                asChild
              >
                <Link href="/cart" aria-label={`Shopping cart (${displayCartCount} items)`}>
                  <ShoppingBag className="h-[18px] w-[18px]" aria-hidden="true" />
                  {displayCartCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-indigo-500 px-1 text-[10px] font-bold text-white ring-2 ring-slate-950">
                      {displayCartCount}
                    </span>
                  )}
                </Link>
              </Button>
            )}

            <div className="mx-1 hidden h-5 w-px bg-white/10 sm:block" aria-hidden="true" />

            {/* Desktop User Menu / Auth */}
            {isLoggedIn && user ? (
              <div className="relative hidden sm:block" ref={userDropdownRef}>
                <button
                  type="button"
                  aria-expanded={isUserMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => setIsUserMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/70 py-1 pl-1.5 pr-3 transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xs font-bold text-white">
                    {userInitial}
                  </div>
                  <span className="max-w-[100px] truncate text-sm font-medium text-slate-200">
                    {user.name}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-slate-400 transition-transform",
                      isUserMenuOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 py-2 shadow-2xl backdrop-blur-xl"
                    >
                      <div className="mb-1 border-b border-white/10 px-4 py-3">
                        <p className="truncate text-sm font-semibold text-white">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-slate-400">
                          {user.email}
                        </p>
                      </div>

                      <Link
                        role="menuitem"
                        href="/profile"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
                      >
                        <User className="h-4 w-4" aria-hidden="true" />
                        <span>My Profile</span>
                      </Link>

                      <Link
                        role="menuitem"
                        href={dashboardHref}
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
                      >
                        {user.role === "CUSTOMER" ? (
                          <Package className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>{dashboardLabel}</span>
                      </Link>

                      <div className="my-1 h-px bg-white/10" />

                      <button
                        type="button"
                        role="menuitem"
                        disabled={isLoggingOut}
                        onClick={() => executeLogout()}
                        className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-rose-400 transition-colors hover:bg-rose-500/10 disabled:opacity-50"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        <span>{isLoggingOut ? "Signing out…" : "Logout"}</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Button
                  variant="ghost"
                  className="rounded-full text-slate-300 hover:bg-white/5 hover:text-white"
                  asChild
                >
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button
                  className="rounded-full bg-white px-5 font-semibold text-slate-900 hover:bg-slate-200"
                  asChild
                >
                  <Link href="/register">Sign up</Link>
                </Button>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
              className="rounded-full text-slate-300 hover:bg-white/10 hover:text-white md:hidden"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </Button>
          </div>
        </nav>
      </header>

      {/* MOBILE DRAWER MENU */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 top-16 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-x-0 top-16 z-40 max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-white/10 bg-slate-950/95 backdrop-blur-xl md:hidden"
            >
              <div className="space-y-5 px-4 py-5">
                {/* Mobile Search */}
                <form onSubmit={handleSearchSubmit} role="search">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      aria-label="Search products"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search products…"
                      className="h-11 w-full rounded-xl border border-white/10 bg-slate-900 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </form>

                {/* Links */}
                <div className="space-y-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        "block rounded-xl px-4 py-3 text-base font-medium transition-colors",
                        pathname === link.href
                          ? "bg-white/10 text-white"
                          : "text-slate-300 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>

                {/* Categories */}
                {categories.length > 0 && (
                  <div className="space-y-2 border-t border-white/10 pt-4">
                    <p className="px-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Categories
                    </p>
                    <div className="flex flex-wrap gap-2 px-4">
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/products?categoryId=${encodeURIComponent(cat.id)}`}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="rounded-full border border-white/10 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-indigo-500/40 hover:text-white"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="h-px w-full bg-white/10" />

                {/* User Section */}
                {isLoggedIn && user ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3 px-4 py-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 font-bold text-white">
                        {userInitial}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-white">{user.name}</p>
                        <p className="truncate text-xs text-slate-400">{user.email}</p>
                      </div>
                    </div>

                    <Link
                      href="/profile"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-300 hover:bg-white/5 hover:text-white"
                    >
                      <User className="h-5 w-5" aria-hidden="true" />
                      <span>My Profile</span>
                    </Link>
                    <Link
                      href={dashboardHref}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-300 hover:bg-white/5 hover:text-white"
                    >
                      <Package className="h-5 w-5" aria-hidden="true" />
                      <span>{dashboardLabel}</span>
                    </Link>
                    <button
                      type="button"
                      disabled={isLoggingOut}
                      onClick={() => executeLogout()}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-rose-400 hover:bg-rose-500/10"
                    >
                      <LogOut className="h-5 w-5" aria-hidden="true" />
                      <span>{isLoggingOut ? "Signing out…" : "Logout"}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <Button
                      variant="outline"
                      className="h-11 w-full border-white/10 bg-transparent text-white"
                      asChild
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Link href="/login">Sign in</Link>
                    </Button>
                    <Button
                      className="h-11 w-full bg-white font-semibold text-slate-900 hover:bg-slate-200"
                      asChild
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Link href="/register">Sign up</Link>
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
