"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ALL_BRANDS, type Product, type ProductCategory } from "@/types/store";
import { ProductCard } from "@/components/store/ProductCard";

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

const RAM_OPTIONS = ["6 GB", "8 GB", "12 GB", "16 GB"];
const STORAGE_OPTIONS = ["128 GB", "256 GB", "512 GB"];

export function ShopCatalogueClient({ products }: { products: Product[] }) {
  const searchParams = useSearchParams();

  const initialBrand = searchParams.get("brand");
  const initialCategory = searchParams.get("category");
  const initialQuery = searchParams.get("q") ?? "";
  const initialSort = searchParams.get("sort") ?? "popularity";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    initialBrand ? [initialBrand] : []
  );
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialCategory ?? "All"
  );
  const [selectedRam, setSelectedRam] = useState<string>("All");
  const [selectedStorage, setSelectedStorage] = useState<string>("All");
  const [screenFilter, setScreenFilter] = useState<string>("All");
  const [minBattery, setMinBattery] = useState<number>(0);
  const [minCameraMp, setMinCameraMp] = useState<number>(0);
  const [only5G, setOnly5G] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>(initialSort);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  function toggleBrand(brand: string) {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  }

  function resetAllFilters() {
    setSearchQuery("");
    setSelectedBrands([]);
    setSelectedCategory("All");
    setSelectedRam("All");
    setSelectedStorage("All");
    setScreenFilter("All");
    setMinBattery(0);
    setMinCameraMp(0);
    setOnly5G(false);
    setSortBy("popularity");
  }

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (q) {
        const match =
          p.brand.toLowerCase().includes(q) ||
          p.model.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q);
        if (!match) return false;
      }

      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) {
        return false;
      }

      if (selectedCategory !== "All") {
        const hasCat =
          p.category === selectedCategory ||
          p.secondaryCategories?.includes(selectedCategory as ProductCategory);
        if (!hasCat) return false;
      }

      if (selectedRam !== "All") {
        const hasRam = p.variants.some((v) => v.ram === selectedRam);
        if (!hasRam) return false;
      }

      if (selectedStorage !== "All") {
        const hasStorage = p.variants.some((v) => v.storage === selectedStorage);
        if (!hasStorage) return false;
      }

      if (screenFilter === "compact" && (p.screenSizeInches <= 0 || p.screenSizeInches > 6.5)) {
        return false;
      }
      if (screenFilter === "large" && p.screenSizeInches <= 6.5) {
        return false;
      }

      if (minBattery > 0 && p.batteryMah < minBattery) return false;
      if (minCameraMp > 0 && p.mainCameraMp < minCameraMp) return false;
      if (only5G && !p.is5G) return false;

      return true;
    });

    const sorted = [...list];
    if (sortBy === "newest") {
      sorted.sort((a, b) => Number(b.isNewLaunch) - Number(a.isNewLaunch));
    } else if (sortBy === "brand-asc") {
      sorted.sort((a, b) => a.brand.localeCompare(b.brand));
    } else {
      sorted.sort((a, b) => b.reviewCount - a.reviewCount);
    }

    return sorted;
  }, [
    products,
    searchQuery,
    selectedBrands,
    selectedCategory,
    selectedRam,
    selectedStorage,
    screenFilter,
    minBattery,
    minCameraMp,
    only5G,
    sortBy,
  ]);

  const filterSidebarContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
          Filters
        </h2>
        <button
          type="button"
          onClick={resetAllFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-xs font-bold text-slate-700 mb-2.5">Category</h3>
        <div className="space-y-1.5">
          {["All", ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? "bg-blue-700 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h3 className="text-xs font-bold text-slate-700 mb-2.5">Brand</h3>
        <div className="grid grid-cols-2 gap-1.5">
          {ALL_BRANDS.map((brand) => {
            const active = selectedBrands.includes(brand);
            return (
              <button
                key={brand}
                type="button"
                onClick={() => toggleBrand(brand)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border text-left transition-colors cursor-pointer ${
                  active
                    ? "bg-blue-50 border-blue-600 text-blue-800"
                    : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5G Toggle */}
      <label className="flex items-center justify-between rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 cursor-pointer">
        <span className="text-xs font-bold text-slate-800">5G Connectivity Only</span>
        <input
          type="checkbox"
          checked={only5G}
          onChange={(e) => setOnly5G(e.target.checked)}
          className="w-4 h-4 accent-blue-700 rounded cursor-pointer"
        />
      </label>

      {/* RAM */}
      <div>
        <h3 className="text-xs font-bold text-slate-700 mb-2">RAM</h3>
        <div className="flex flex-wrap gap-1.5">
          {["All", ...RAM_OPTIONS].map((ram) => (
            <button
              key={ram}
              type="button"
              onClick={() => setSelectedRam(ram)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                selectedRam === ram
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white border-slate-200 text-slate-600"
              }`}
            >
              {ram}
            </button>
          ))}
        </div>
      </div>

      {/* Internal Storage */}
      <div>
        <h3 className="text-xs font-bold text-slate-700 mb-2">Internal Storage</h3>
        <div className="flex flex-wrap gap-1.5">
          {["All", ...STORAGE_OPTIONS].map((storage) => (
            <button
              key={storage}
              type="button"
              onClick={() => setSelectedStorage(storage)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                selectedStorage === storage
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white border-slate-200 text-slate-600"
              }`}
            >
              {storage}
            </button>
          ))}
        </div>
      </div>

      {/* Screen Size */}
      <div>
        <h3 className="text-xs font-bold text-slate-700 mb-2">Screen Size</h3>
        <select
          value={screenFilter}
          onChange={(e) => setScreenFilter(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="All">All Screen Sizes</option>
          <option value="compact">Compact (≤ 6.5&quot;)</option>
          <option value="large">Large Display (&gt; 6.5&quot;)</option>
        </select>
      </div>

      {/* Battery Capacity */}
      <div>
        <h3 className="text-xs font-bold text-slate-700 mb-2">Battery Capacity</h3>
        <select
          value={minBattery}
          onChange={(e) => setMinBattery(Number(e.target.value))}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value={0}>Any Battery</option>
          <option value={4500}>4,500 mAh+</option>
          <option value={5000}>5,000 mAh+</option>
          <option value={5500}>5,500 mAh+</option>
          <option value={6000}>6,000 mAh Monster</option>
        </select>
      </div>

      {/* Camera Specs */}
      <div>
        <h3 className="text-xs font-bold text-slate-700 mb-2">Main Camera</h3>
        <select
          value={minCameraMp}
          onChange={(e) => setMinCameraMp(Number(e.target.value))}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value={0}>All Cameras</option>
          <option value={48}>48 MP+ Pro Sensor</option>
          <option value={50}>50 MP+ Flagship Optics</option>
          <option value={200}>200 MP Ultra Zoom</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs mb-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Sri Mobiles Catalogue
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Explore Smartphones, Wearables & Gear
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Filter by brand, RAM, storage, camera, battery, or 5G and tap WhatsApp Enquiry for today&apos;s best store price.
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search brand or model..."
                className="w-full rounded-2xl border border-slate-200 bg-[#F9FAFB] pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="rounded-2xl border border-slate-200 bg-[#F9FAFB] px-4 py-2.5 text-sm font-semibold text-slate-800 focus:border-blue-600 focus:outline-none cursor-pointer"
            >
              <option value="popularity">Sort: Popularity</option>
              <option value="newest">Sort: Newest Arrivals</option>
              <option value="brand-asc">Sort: Brand A–Z</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 text-white px-4 py-3 text-sm font-semibold min-h-[44px]"
            >
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </button>
          </div>
        </div>

        {/* Mobile-First Quick Filter Chips */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSelectedBrands([]);
              setOnly5G(false);
            }}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold border transition-colors cursor-pointer min-h-[38px] ${
              selectedCategory === "All" && selectedBrands.length === 0 && !only5G
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-[#F9FAFB] text-slate-700 border-slate-200 hover:border-blue-300"
            }`}
          >
            All Devices
          </button>

          <button
            type="button"
            onClick={() => setOnly5G((v) => !v)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold border transition-colors cursor-pointer min-h-[38px] ${
              only5G
                ? "bg-blue-700 text-white border-blue-700"
                : "bg-[#F9FAFB] text-slate-700 border-slate-200 hover:border-blue-300"
            }`}
          >
            5G Only
          </button>

          {["Premium Smartphones", "5G Smartphones", "Pre-Owned Phones", "Laptops", "Smart TVs & Audio"].map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  setSelectedCategory(selectedCategory === cat ? "All" : cat)
                }
                className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold border transition-colors cursor-pointer min-h-[38px] ${
                  selectedCategory === cat
                    ? "bg-blue-700 text-white border-blue-700"
                    : "bg-[#F9FAFB] text-slate-700 border-slate-200 hover:border-blue-300"
                }`}
              >
                {cat}
              </button>
            )
          )}

          {["Apple", "Samsung", "OnePlus", "Vivo", "Nothing"].map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => toggleBrand(brand)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold border transition-colors cursor-pointer min-h-[38px] ${
                selectedBrands.includes(brand)
                  ? "bg-amber-600 text-white border-amber-600"
                  : "bg-[#F9FAFB] text-slate-700 border-slate-200 hover:border-blue-300"
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs">
            {filterSidebarContent}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-5">
            <p className="text-sm font-semibold text-slate-600">
              Showing <span className="text-slate-900 font-bold">{filteredProducts.length}</span>{" "}
              {filteredProducts.length === 1 ? "device" : "devices"}
            </p>
            {(selectedBrands.length > 0 ||
              selectedCategory !== "All" ||
              only5G ||
              searchQuery) && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
              >
                Clear active filters
              </button>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center">
              <h3 className="text-lg font-bold text-slate-900">
                No matching devices found
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Try relaxing your RAM, storage, or camera filters to see more smartphones.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-5 rounded-xl bg-blue-700 text-white px-5 py-2.5 text-sm font-semibold cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex justify-start lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative z-10 w-full max-w-xs bg-white h-full overflow-y-auto p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <span className="font-bold text-slate-900">Filter Devices</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {filterSidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
