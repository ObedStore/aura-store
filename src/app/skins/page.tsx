"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, Star, ShoppingCart, Heart, Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { formatPrice } from "@/lib/utils";

interface Skin {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string | null;
  sold: boolean;
  featured: boolean;
  averageRating: number;
  purchaseCount: number;
  images: { id: string; url: string }[];
  _count: { reviews: number };
}

export default function SkinsPage() {
  const { data: session } = useSession();
  const [skins, setSkins] = useState<Skin[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchSkins();
  }, [search, sort, category, page]);

  async function fetchSkins() {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        sort,
        page: page.toString(),
        limit: "12",
      });
      if (category) params.set("category", category);

      const res = await fetch(`/api/skins?${params}`);
      const data = await res.json();

      if (data.success) {
        setSkins(data.data.skins);
        setCategories(data.data.categories);
        setTotalPages(data.data.pagination.totalPages);
      }
    } catch (error) {
      console.error("Fetch skins error:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function addToCart(skinId: string) {
    if (!session) return;
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skinId }),
    });
  }

  async function toggleWishlist(skinId: string) {
    if (!session) return;
    await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skinId }),
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Koleksi Skin</h1>
        <p className="text-text-muted">
          Jelajahi koleksi skin Minecraft premium kami
        </p>
      </div>

      {/* Filters */}
      <div className="card mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <input
              type="text"
              placeholder="Cari skin..."
              className="input pl-10"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <div className="flex gap-3">
            <select
              className="input w-auto"
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
            >
              <option value="">Semua</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              className="input w-auto"
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="price_asc">Termurah</option>
              <option value="price_desc">Termahal</option>
              <option value="popular">Terpopuler</option>
              <option value="rating">Rating Tertinggi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : skins.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-text-muted text-lg">Tidak ada skin ditemukan</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {skins.map((skin) => (
              <div key={skin.id} className="card group relative overflow-hidden">
                <Link href={`/skins/${skin.id}`}>
                  <div className="aspect-square rounded-xl bg-surface-light overflow-hidden mb-4">
                    {skin.images[0] ? (
                      <img
                        src={skin.images[0].url}
                        alt={skin.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-text-muted">
                        No Image
                      </div>
                    )}
                  </div>
                </Link>

                {skin.sold && (
                  <div className="absolute top-4 right-4 badge-danger">Sold Out</div>
                )}

                <Link href={`/skins/${skin.id}`}>
                  <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
                    {skin.name}
                  </h3>
                </Link>

                {skin.category && (
                  <span className="text-xs text-text-muted">{skin.category}</span>
                )}

                <div className="flex items-center gap-2 mt-2">
                  <Star className="w-4 h-4 text-accent fill-accent" />
                  <span className="text-sm text-text-muted">
                    {skin.averageRating > 0 ? skin.averageRating.toFixed(1) : "Baru"}
                    {" "}({skin._count.reviews})
                  </span>
                </div>

                <div className="flex items-center justify-between mt-4">
                  <span className="text-lg font-bold text-primary">
                    {formatPrice(skin.price)}
                  </span>
                  <div className="flex gap-1">
                    {session && !skin.sold && (
                      <button
                        onClick={() => addToCart(skin.id)}
                        className="btn-ghost p-2"
                        title="Tambah ke keranjang"
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </button>
                    )}
                    {session && (
                      <button
                        onClick={() => toggleWishlist(skin.id)}
                        className="btn-ghost p-2"
                        title="Wishlist"
                      >
                        <Heart className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${
                    page === p
                      ? "bg-primary text-white"
                      : "bg-surface text-text-muted hover:text-text"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

