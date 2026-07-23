"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2, ShoppingBag, ArrowLeft, Loader2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface CartItem {
  id: string;
  skin: {
    id: string;
    name: string;
    price: number;
    sold: boolean;
    images: { url: string }[];
  };
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCart();
  }, []);

  async function fetchCart() {
    try {
      const res = await fetch("/api/cart");
      const data = await res.json();
      if (data.success) {
        setItems(data.data);
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function removeFromCart(skinId: string) {
    await fetch(`/api/cart?skinId=${skinId}`, { method: "DELETE" });
    setItems((prev) => prev.filter((item) => item.skin.id !== skinId));
  }

  const total = items.reduce((sum, item) => sum + item.skin.price, 0);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Keranjang</h1>

      {items.length === 0 ? (
        <div className="card text-center py-12">
          <ShoppingBag className="w-12 h-12 text-text-muted mx-auto mb-4" />
          <p className="text-text-muted mb-4">Keranjang masih kosong</p>
          <Link href="/skins" className="btn-primary inline-block">
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="card flex items-center gap-4">
              <Link
                href={`/skins/${item.skin.id}`}
                className="w-20 h-20 rounded-xl bg-surface-light overflow-hidden flex-shrink-0"
              >
                {item.skin.images[0] ? (
                  <img
                    src={item.skin.images[0].url}
                    alt={item.skin.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-text-muted text-sm">
                    No Img
                  </div>
                )}
              </Link>
              <div className="flex-1 min-w-0">
                <Link
                  href={`/skins/${item.skin.id}`}
                  className="font-semibold hover:text-primary transition-colors truncate block"
                >
                  {item.skin.name}
                </Link>
                <p className="text-primary font-bold mt-1">
                  {formatPrice(item.skin.price)}
                </p>
              </div>
              <Link
                href={`/skins/${item.skin.id}`}
                className="btn-primary text-sm"
              >
                Beli
              </Link>
              <button
                onClick={() => removeFromCart(item.skin.id)}
                className="btn-ghost p-2 text-danger"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <span className="font-semibold">Total</span>
              <span className="text-2xl font-bold text-primary">
                {formatPrice(total)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

