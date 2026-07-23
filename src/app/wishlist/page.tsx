"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Loader2, Trash2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { formatPrice } from "@/lib/utils";

interface WishlistItem {
  id: string;
  skin: {
    id: string;
    name: string;
    price: number;
    sold: boolean;
    averageRating: number;
    images: { url: string }[];
    _count: { reviews: number };
  };
}

export default function WishlistPage() {
  const { data: session } = useSession();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (session) fetchWishlist();
    else setIsLoading(false);
  }, [session]);

  async function fetchWishlist() {
    try {
      const res = await fetch("/api/wishlist");
      const data = await res.json();
      if (data.success) {
        setItems(data.data);
      }
    } catch (error) {
      console.error("Error fetching wishlist:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function removeFromWishlist(skinId: string) {
    await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skinId }),
    });
    setItems((prev) => prev.filter((item) => item.skin.id !== skinId));
  }

  async function addToCart(skinId: string) {
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skinId }),
    });
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="text-center py-20">
        <Heart className="w-12 h-12 text-text-muted mx-auto mb-4" />
        <p className="text-text-muted mb-4">
          Masuk untuk melihat wishlist
        </p>
        <Link href="/auth/login" className="btn-primary inline-block">
          Masuk
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Wishlist</h1>

      {items.length === 0 ? (
        <div className="card text-center py-12">
          <Heart className="w-12 h-12 text-text-muted mx-auto mb-4" />
          <p className="text-text-muted mb-4">
            Wishlist masih kosong
          </p>
          <Link href="/skins" className="btn-primary inline-block">
            Jelajahi Skin
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item) => (
            <div key={item.id} className="card group">
              <Link href={`/skins/${item.skin.id}`}>
                <div className="aspect-square rounded-xl bg-surface-light overflow-hidden mb-4">
                  {item.skin.images[0] ? (
                    <img
                      src={item.skin.images[0].url}
                      alt={item.skin.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-text-muted">
                      No Image
                    </div>
                  )}
                </div>
              </Link>

              {item.skin.sold && (
                <div className="badge-danger mb-2">Sold Out</div>
              )}

              <Link href={`/skins/${item.skin.id}`}>
                <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
                  {item.skin.name}
                </h3>
              </Link>

              <p className="text-lg font-bold text-primary mb-3">
                {formatPrice(item.skin.price)}
              </p>

              <div className="flex gap-2">
                {!item.skin.sold && (
                  <button
                    onClick={() => addToCart(item.skin.id)}
                    className="btn-secondary text-sm flex-1 flex items-center justify-center gap-1"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Cart
                  </button>
                )}
                <Link
                  href={`/skins/${item.skin.id}`}
                  className="btn-primary text-sm flex-1 text-center"
                >
                  Detail
                </Link>
                <button
                  onClick={() => removeFromWishlist(item.skin.id)}
                  className="btn-ghost p-2 text-danger"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

