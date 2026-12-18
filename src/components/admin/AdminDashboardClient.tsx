"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Megaphone,
  MessageSquare,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  ALL_BRANDS,
  type BrandName,
  type OfferBanner,
  type OfferBannerTheme,
  type Product,
  type ProductCategory,
  type ProductColor,
  type ProductVariant,
} from "@/types/store";
import { formatINR } from "@/config/store";

const CATEGORIES: ProductCategory[] = [
  "Smartphones",
  "Premium Smartphones",
  "Budget Smartphones",
  "5G Smartphones",
  "Pre-Owned Phones",
  "Laptops",
  "Smart TVs & Audio",
  "Smartwatches",
  "Accessories",
];

const BANNER_THEMES: { value: OfferBannerTheme; label: string }[] = [
  { value: "cobalt", label: "Cobalt Blue" },
  { value: "amber", label: "Gold / Amber" },
  { value: "emerald", label: "Emerald WhatsApp" },
  { value: "slate", label: "Deep Slate" },
];

type TabKey = "products" | "banners" | "leads";

interface ReservationRow {
  id: string;
  reference_code: string;
  customer_name: string;
  mobile_number: string;
  local_area?: string | null;
  total_amount: number;
  status: string;
  created_at: string;
}

interface InquiryRow {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  source: string;
  created_at: string;
}

function createEmptyProduct(): Partial<Product> {
  return {
    brand: "Apple",
    model: "",
    slug: "",
    category: "Premium Smartphones",
    tagline: "",
    description: "",
    originalPrice: 50000,
    discountedPrice: 46999,
    stockCount: 10,
    rating: 4.8,
    reviewCount: 10,
    screenSizeInches: 6.7,
    batteryMah: 5000,
    mainCameraMp: 50,
    is5G: true,
    isBestseller: false,
    isNewLaunch: true,
    isFeatured: true,
    colors: [{ name: "Midnight Black", hex: "#1E293B" }],
    variants: [
      {
        id: `v-${Date.now()}`,
        ram: "8 GB",
        storage: "128 GB",
        originalPrice: 50000,
        discountedPrice: 46999,
        stockCount: 10,
      },
    ],
    specs: {
      display: "6.7-inch 120Hz AMOLED",
      processor: "Flagship 5G Processor",
      rearCamera: "50MP OIS Main Camera",
      frontCamera: "16MP Selfie Camera",
      battery: "5,000 mAh · Fast Charging",
      os: "Android 15 / iOS",
      network: "5G Dual SIM, Wi-Fi, Bluetooth",
      warranty: "1 Year Official India Brand Warranty",
      build: "Indian Seal Pack",
    },
    images: ["/images/devices/iphone-17.jpg"],
  };
}

function createEmptyBanner(): Partial<OfferBanner> {
  return {
    badge: "Special Showroom Offer",
    title: "",
    subtitle: "",
    ctaLabel: "Enquire on WhatsApp",
    ctaHref: "/shop",
    theme: "cobalt",
    isActive: true,
    displayOrder: 1,
  };
}

export function AdminDashboardClient({
  initialEmail,
  authConfigured,
}: {
  initialEmail: string | null;
  authConfigured: boolean;
}) {
  const [adminEmail, setAdminEmail] = useState<string | null>(initialEmail);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<TabKey>("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<OfferBanner[]>([]);
  const [reservations, setReservations] = useState<ReservationRow[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(
    null
  );
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [editingBanner, setEditingBanner] =
    useState<Partial<OfferBanner> | null>(null);
  const [savingBanner, setSavingBanner] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState<{
    type: "product" | "banner";
    id: string;
    label: string;
  } | null>(null);

  const fetchAdminData = useCallback(async () => {
    setLoadingData(true);
    setErrorBanner(null);
    try {
      const [prodRes, banRes, leadsRes] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/admin/banners"),
        fetch("/api/admin/leads"),
      ]);

      if (prodRes.status === 401 || banRes.status === 401) {
        setAdminEmail(null);
        return;
      }

      if (prodRes.ok) {
        const d = (await prodRes.json()) as { products: Product[] };
        setProducts(d.products ?? []);
      }
      if (banRes.ok) {
        const d = (await banRes.json()) as { banners: OfferBanner[] };
        setBanners(d.banners ?? []);
      }
      if (leadsRes.ok) {
        const d = (await leadsRes.json()) as {
          reservations?: ReservationRow[];
          inquiries?: InquiryRow[];
        };
        setReservations(d.reservations ?? []);
        setInquiries(d.inquiries ?? []);
      }
    } catch {
      setErrorBanner("Could not load admin data. Check server connection.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!adminEmail) return;
    const timer = window.setTimeout(() => {
      void fetchAdminData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [adminEmail, fetchAdminData]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        email?: string;
        error?: string;
      };
      if (!res.ok || !data.success) {
        setLoginError(data.error ?? "Login failed.");
      } else {
        setAdminEmail(data.email ?? loginEmail);
        setLoginPassword("");
      }
    } catch {
      setLoginError("Network error while logging in.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAdminEmail(null);
    setProducts([]);
    setBanners([]);
  }

  async function handleSeedSupabase() {
    setStatusMessage(null);
    setErrorBanner(null);
    const res = await fetch("/api/admin/seed", { method: "POST" });
    const data = (await res.json()) as {
      success?: boolean;
      productsSeeded?: number;
      bannersSeeded?: number;
      error?: string;
    };
    if (!res.ok || !data.success) {
      setErrorBanner(data.error ?? "Seed failed.");
      return;
    }
    setStatusMessage(
      `Synced ${data.productsSeeded} products and ${data.bannersSeeded} offer banners.`
    );
    fetchAdminData();
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    setUploadingImage(true);
    setErrorBanner(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        success?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setErrorBanner(data.error ?? "Failed to upload image.");
      } else {
        const currentImgs = editingProduct.images ?? [];
        setEditingProduct({
          ...editingProduct,
          images: [data.url, ...currentImgs.filter((i) => i !== data.url)],
        });
      }
    } catch {
      setErrorBanner("Image upload error.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);
    setErrorBanner(null);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/admin/products", {
        method: editingProduct.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingProduct),
      });
      const data = (await res.json()) as {
        success?: boolean;
        product?: Product;
        storage?: string;
        error?: string;
      };

      if (!res.ok || !data.success) {
        setErrorBanner(data.error ?? "Could not save product.");
      } else {
        setStatusMessage(
          `Saved "${data.product?.brand} ${data.product?.model}" (${data.storage} store).`
        );
        setEditingProduct(null);
        fetchAdminData();
      }
    } catch {
      setErrorBanner("Network error saving product.");
    } finally {
      setSavingProduct(false);
    }
  }

  async function handleSaveBanner(e: React.FormEvent) {
    e.preventDefault();
    if (!editingBanner) return;
    setSavingBanner(true);
    setErrorBanner(null);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/admin/banners", {
        method: editingBanner.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingBanner),
      });
      const data = (await res.json()) as {
        success?: boolean;
        banner?: OfferBanner;
        error?: string;
      };
      if (!res.ok || !data.success) {
        setErrorBanner(data.error ?? "Could not save banner.");
      } else {
        setStatusMessage(`Updated offer banner "${data.banner?.title}".`);
        setEditingBanner(null);
        fetchAdminData();
      }
    } catch {
      setErrorBanner("Network error saving offer banner.");
    } finally {
      setSavingBanner(false);
    }
  }

  async function handleToggleBannerActive(banner: OfferBanner) {
    const res = await fetch("/api/admin/banners", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...banner, isActive: !banner.isActive }),
    });
    if (res.ok) {
      setStatusMessage(
        `${banner.isActive ? "Paused" : "Activated"} banner "${banner.title}".`
      );
      fetchAdminData();
    }
  }

  async function executeDelete() {
    if (!confirmDelete) return;
    const url =
      confirmDelete.type === "product"
        ? `/api/admin/products?id=${encodeURIComponent(confirmDelete.id)}`
        : `/api/admin/banners?id=${encodeURIComponent(confirmDelete.id)}`;

    const res = await fetch(url, { method: "DELETE" });
    if (res.ok) {
      setStatusMessage(`Deleted ${confirmDelete.label}.`);
      setConfirmDelete(null);
      fetchAdminData();
    } else {
      setErrorBanner("Failed to delete item.");
      setConfirmDelete(null);
    }
  }

  // =========================================================================
  // LOGIN GATE
  // =========================================================================
  if (!adminEmail) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div className="rounded-3xl bg-white border border-slate-200 p-8 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Sri Mobiles Admin Gate
            </h1>
            <p className="text-xs text-slate-500">
              Protected owner dashboard to manage products, pricing, stock, and special offer banners.
            </p>
          </div>

          {!authConfigured && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                Setup Required in .env.local
              </p>
              <p>
                Add <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD</code> (or configure Supabase Auth <code>admin_profiles</code>) in <code>.env.local</code>, then restart the server to sign in.
              </p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="owner@srimobilesjagtial.in"
                className="w-full rounded-xl border border-slate-200 bg-[#F9FAFB] px-3.5 py-2.5 text-sm focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-slate-200 bg-[#F9FAFB] px-3.5 py-2.5 text-sm focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="text-xs font-semibold text-rose-600">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-2xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-bold text-sm py-3 shadow-md cursor-pointer"
            >
              {loggingIn ? "Verifying..." : "Sign In to Admin"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.brand.toLowerCase().includes(q) ||
      p.model.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  // =========================================================================
  // AUTHENTICATED ADMIN DASHBOARD
  // =========================================================================
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Top Bar */}
      <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
            <ShieldCheck className="w-4 h-4" /> Admin Workspace · {adminEmail}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Sri Mobiles Store Manager
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSeedSupabase}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F9FAFB] hover:bg-slate-100 text-slate-800 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <Database className="w-4 h-4 text-blue-700" />
            Sync Default Catalog
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-3.5 py-2 text-xs font-bold"
          >
            View Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {statusMessage && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center justify-between">
          <span className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {statusMessage}
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-emerald-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorBanner && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-900 flex items-center justify-between">
          <span className="flex items-center gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            {errorBanner}
          </span>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            className="text-rose-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            key: "products" as const,
            label: `Products (${products.length})`,
            icon: Package,
          },
          {
            key: "banners" as const,
            label: `Special Offer Banners (${banners.length})`,
            icon: Megaphone,
          },
          {
            key: "leads" as const,
            label: `Enquiries & Reservations (${reservations.length + inquiries.length})`,
            icon: MessageSquare,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                active
                  ? "bg-blue-700 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: PRODUCTS MANAGER                                           */}
      {/* ================================================================= */}
      {activeTab === "products" && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products by brand, model, or category..."
                className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setEditingProduct(createEmptyProduct())}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white px-5 py-2.5 text-sm font-bold shadow-md shadow-blue-700/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add New Product
            </button>
          </div>

          {loadingData && products.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
              Loading inventory...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="rounded-3xl bg-white border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="relative w-20 h-20 rounded-2xl bg-[#F9FAFB] border border-slate-100 shrink-0">
                      <Image
                        src={product.images[0] || "/images/devices/iphone-17.jpg"}
                        alt={product.model}
                        fill
                        sizes="80px"
                        className="object-contain p-1.5"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-bold uppercase text-blue-700">
                        {product.brand} · {product.category}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 truncate">
                        {product.model}
                      </h3>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-sm font-extrabold text-slate-900">
                          {formatINR(product.discountedPrice)}
                        </span>
                        <span className="text-xs text-slate-400 line-through">
                          {formatINR(product.originalPrice)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Stock: <strong>{product.stockCount}</strong> ·{" "}
                        {product.variants.length} variant(s)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                    <div className="flex flex-wrap gap-1">
                      {product.isBestseller && (
                        <span className="rounded-md bg-amber-50 text-amber-700 px-2 py-0.5 text-[10px] font-bold">
                          Bestseller
                        </span>
                      )}
                      {product.isNewLaunch && (
                        <span className="rounded-md bg-blue-50 text-blue-700 px-2 py-0.5 text-[10px] font-bold">
                          New
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(product)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 hover:bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            type: "product",
                            id: product.id,
                            label: `${product.brand} ${product.model}`,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: SPECIAL OFFER BANNERS MANAGER                              */}
      {/* ================================================================= */}
      {activeTab === "banners" && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Homepage Special Offer Banners
              </h2>
              <p className="text-xs text-slate-500">
                Active banners rotate at the top of the Sri Mobiles homepage immediately after saving.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setEditingBanner(createEmptyBanner())}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white px-5 py-2.5 text-sm font-bold shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Special Offer Banner
            </button>
          </div>

          <div className="space-y-3">
            {banners.map((banner) => (
              <div
                key={banner.id}
                className="rounded-3xl bg-white border border-slate-200/80 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        banner.isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {banner.isActive ? "Active on Homepage" : "Hidden"}
                    </span>
                    <span className="rounded-full bg-blue-50 text-blue-700 px-2.5 py-0.5 text-[11px] font-bold">
                      {banner.badge}
                    </span>
                    <span className="text-xs text-slate-400">
                      Order #{banner.displayOrder} · Theme: {banner.theme}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {banner.title}
                  </h3>
                  <p className="text-xs text-slate-600">{banner.subtitle}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleBannerActive(banner)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    {banner.isActive ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Show
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingBanner(banner)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 hover:bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmDelete({
                        type: "banner",
                        id: banner.id,
                        label: banner.title,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: RESERVATIONS & OWNER INQUIRIES                             */}
      {/* ================================================================= */}
      {activeTab === "leads" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white border border-slate-200/80 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">
              Recent Store Reservations
            </h2>
            {reservations.length === 0 ? (
              <p className="text-xs text-slate-500">
                No reservations recorded yet (or connect Supabase in .env.local to view live database records).
              </p>
            ) : (
              <div className="space-y-3">
                {reservations.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl bg-[#F9FAFB] border border-slate-200/70 p-4 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>
                        {r.reference_code} · {r.customer_name}
                      </span>
                      <span className="text-blue-700">{formatINR(r.total_amount)}</span>
                    </div>
                    <p className="text-slate-600">
                      Phone: {r.mobile_number} {r.local_area ? `· ${r.local_area}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-white border border-slate-200/80 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">
              Footer & Contact Page Owner Inquiries
            </h2>
            {inquiries.length === 0 ? (
              <p className="text-xs text-slate-500">
                No inquiries stored yet (or connect Supabase in .env.local to view live customer messages).
              </p>
            ) : (
              <div className="space-y-3">
                {inquiries.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-2xl bg-[#F9FAFB] border border-slate-200/70 p-4 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>
                        {q.name} ({q.phone})
                      </span>
                      <span className="text-slate-400">{q.source}</span>
                    </div>
                    <p className="text-slate-700">{q.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PRODUCT ADD / EDIT MODAL                                          */}
      {/* ================================================================= */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-extrabold text-slate-900">
                {editingProduct.id ? "Edit Product Details" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Brand *
                  </label>
                  <select
                    value={editingProduct.brand ?? "Apple"}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        brand: e.target.value as BrandName,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                  >
                    {[...ALL_BRANDS, "HP", "Nikashi"].map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Model Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.model ?? ""}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, model: e.target.value })
                    }
                    placeholder="e.g. iPhone 17 Pro"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={editingProduct.category ?? "5G Smartphones"}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as ProductCategory,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Original MRP (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={editingProduct.originalPrice ?? 0}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        originalPrice: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Offer Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={editingProduct.discountedPrice ?? 0}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        discountedPrice: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Stock Count
                  </label>
                  <input
                    type="number"
                    value={editingProduct.stockCount ?? 10}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stockCount: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  value={editingProduct.tagline ?? ""}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, tagline: e.target.value })
                  }
                  placeholder="Short highlight (e.g. Indian Seal Pack · ₹0 Down Payment EMI)"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingProduct.description ?? ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-700">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.is5G)}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, is5G: e.target.checked })
                    }
                  />
                  5G Ready
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isBestseller)}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        isBestseller: e.target.checked,
                      })
                    }
                  />
                  Bestseller
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isNewLaunch)}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        isNewLaunch: e.target.checked,
                      })
                    }
                  />
                  Latest Launch
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isFeatured)}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        isFeatured: e.target.checked,
                      })
                    }
                  />
                  Featured
                </label>
              </div>

              {/* Primary Variant */}
              <div className="rounded-2xl bg-[#F9FAFB] border border-slate-200 p-4 space-y-3">
                <p className="text-xs font-bold text-slate-800">
                  Primary Variant & Colour
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="RAM (e.g. 8 GB)"
                    value={editingProduct.variants?.[0]?.ram ?? "8 GB"}
                    onChange={(e) => {
                      const prev = editingProduct.variants ?? [];
                      const first: ProductVariant = prev[0] ?? {
                        id: `v-${Date.now()}`,
                        ram: "8 GB",
                        storage: "128 GB",
                        originalPrice: editingProduct.originalPrice ?? 50000,
                        discountedPrice: editingProduct.discountedPrice ?? 46999,
                        stockCount: editingProduct.stockCount ?? 10,
                      };
                      setEditingProduct({
                        ...editingProduct,
                        variants: [
                          {
                            ...first,
                            ram: e.target.value,
                            originalPrice: editingProduct.originalPrice ?? first.originalPrice,
                            discountedPrice:
                              editingProduct.discountedPrice ?? first.discountedPrice,
                          },
                          ...prev.slice(1),
                        ],
                      });
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Storage (e.g. 256 GB)"
                    value={editingProduct.variants?.[0]?.storage ?? "128 GB"}
                    onChange={(e) => {
                      const prev = editingProduct.variants ?? [];
                      const first: ProductVariant = prev[0] ?? {
                        id: `v-${Date.now()}`,
                        ram: "8 GB",
                        storage: "128 GB",
                        originalPrice: editingProduct.originalPrice ?? 50000,
                        discountedPrice: editingProduct.discountedPrice ?? 46999,
                        stockCount: editingProduct.stockCount ?? 10,
                      };
                      setEditingProduct({
                        ...editingProduct,
                        variants: [{ ...first, storage: e.target.value }, ...prev.slice(1)],
                      });
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Colour Name"
                    value={editingProduct.colors?.[0]?.name ?? "Midnight Black"}
                    onChange={(e) => {
                      const prev = editingProduct.colors ?? [];
                      const first: ProductColor = prev[0] ?? {
                        name: "Midnight Black",
                        hex: "#1E293B",
                      };
                      setEditingProduct({
                        ...editingProduct,
                        colors: [{ ...first, name: e.target.value }, ...prev.slice(1)],
                      });
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Hex (#1E293B)"
                    value={editingProduct.colors?.[0]?.hex ?? "#1E293B"}
                    onChange={(e) => {
                      const prev = editingProduct.colors ?? [];
                      const first: ProductColor = prev[0] ?? {
                        name: "Midnight Black",
                        hex: "#1E293B",
                      };
                      setEditingProduct({
                        ...editingProduct,
                        colors: [{ ...first, hex: e.target.value }, ...prev.slice(1)],
                      });
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
              </div>

              {/* Product Image Upload + URL */}
              <div className="rounded-2xl bg-[#F9FAFB] border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-800">
                    Product Image
                  </p>
                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImage ? "Uploading..." : "Upload Image"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={editingProduct.images?.[0] ?? ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      images: [e.target.value, ...(editingProduct.images?.slice(1) ?? [])],
                    })
                  }
                  placeholder="/images/phone-iphone-pro.jpg or uploaded URL"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="rounded-xl bg-blue-700 hover:bg-blue-800 text-white px-6 py-2 text-sm font-bold cursor-pointer"
                >
                  {savingProduct ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* OFFER BANNER ADD / EDIT MODAL                                     */}
      {/* ================================================================= */}
      {editingBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-extrabold text-slate-900">
                {editingBanner.id ? "Edit Special Offer Banner" : "Create Offer Banner"}
              </h2>
              <button
                type="button"
                onClick={() => setEditingBanner(null)}
                className="w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBanner} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    value={editingBanner.badge ?? ""}
                    onChange={(e) =>
                      setEditingBanner({ ...editingBanner, badge: e.target.value })
                    }
                    placeholder="e.g. Dasara Sale · ₹0 Down Payment"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Banner Theme
                  </label>
                  <select
                    value={editingBanner.theme ?? "cobalt"}
                    onChange={(e) =>
                      setEditingBanner({
                        ...editingBanner,
                        theme: e.target.value as OfferBannerTheme,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                  >
                    {BANNER_THEMES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Offer Headline *
                </label>
                <input
                  type="text"
                  required
                  value={editingBanner.title ?? ""}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, title: e.target.value })
                  }
                  placeholder="e.g. iPhone 17 (256GB) Special Price ₹84,999 + Exchange Bonus"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Subtitle / Terms
                </label>
                <textarea
                  rows={2}
                  value={editingBanner.subtitle ?? ""}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, subtitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Button Text
                  </label>
                  <input
                    type="text"
                    value={editingBanner.ctaLabel ?? ""}
                    onChange={(e) =>
                      setEditingBanner({ ...editingBanner, ctaLabel: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Button Link (/shop or WhatsApp URL)
                  </label>
                  <input
                    type="text"
                    value={editingBanner.ctaHref ?? "/shop"}
                    onChange={(e) =>
                      setEditingBanner({ ...editingBanner, ctaHref: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingBanner.isActive ?? true}
                    onChange={(e) =>
                      setEditingBanner({
                        ...editingBanner,
                        isActive: e.target.checked,
                      })
                    }
                  />
                  Show on Homepage Immediately
                </label>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">Order:</span>
                  <input
                    type="number"
                    min={1}
                    value={editingBanner.displayOrder ?? 1}
                    onChange={(e) =>
                      setEditingBanner({
                        ...editingBanner,
                        displayOrder: Number(e.target.value),
                      })
                    }
                    className="w-16 rounded-xl border border-slate-200 px-2 py-1 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBanner(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingBanner}
                  className="rounded-xl bg-blue-700 hover:bg-blue-800 text-white px-6 py-2 text-sm font-bold cursor-pointer"
                >
                  {savingBanner ? "Saving..." : "Save Offer Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* DELETE CONFIRMATION DIALOG                                        */}
      {/* ================================================================= */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">
              Confirm Deletion
            </h3>
            <p className="text-sm text-slate-600">
              Are you sure you want to delete <strong>{confirmDelete.label}</strong>? This action removes it from the storefront immediately.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDelete}
                className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-5 py-2 text-sm font-bold cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
