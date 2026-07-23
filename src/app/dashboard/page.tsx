"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Package, Download, Star, Loader2, User } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface Purchase {
  id: string;
  createdAt: string;
  price: number;
  status: string;
  downloaded: boolean;
  skin: {
    id: string;
    name: string;
    images: { url: string }[];
  };
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPurchases();
  }, []);

  async function fetchPurchases() {
    try {
      const res = await fetch("/api/purchases");
      const data = await res.json();
      if (data.success) {
        setPurchases(data.data);
      }
    } catch (error) {
      console.error("Error fetching purchases:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDownload(purchaseId: string, skinName: string) {
    try {
      const res = await fetch(`/api/downloads/${purchaseId}`);
      if (!res.ok) {
        const error = await res.json();
        alert(error.error || "Gagal download");
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${skinName}.png`;
      a.click();
      window.URL.revokeObjectURL(url);
      fetchPurchases(); // Refresh to update download status
    } catch (error) {
      alert("Gagal download skin");
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Section */}
      <div className="card mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
            {user?.image ? (
              <img src={user.image} alt="" className="w-16 h-16 rounded-full" />
            ) : (
              <User className="w-8 h-8 text-primary" />
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{user?.name || "User"}</h1>
            <p className="text-text-muted">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Package className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{purchases.length}</p>
              <p className="text-sm text-text-muted">Total Pembelian</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-success/20 flex items-center justify-center">
              <Download className="w-6 h-6 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {purchases.filter((p) => p.downloaded).length}
              </p>
              <p className="text-sm text-text-muted">Sudah Di-download</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
              <Star className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {purchases.length > 0
                  ? formatPrice(
                      purchases.reduce((sum, p) => sum + p.price, 0)
                    )
                  : "0"}
              </p>
              <p className="text-sm text-text-muted">Total Pengeluaran</p>
            </div>
          </div>
        </div>
      </div>

      {/* Purchase History */}
      <h2 className="text-xl font-bold mb-4">Riwayat Pembelian</h2>

      {purchases.length === 0 ? (
        <div className="card text-center py-12">
          <Package className="w-12 h-12 text-text-muted mx-auto mb-4" />
          <p className="text-text-muted mb-4">
            Belum ada pembelian. Yuk belanja skin sekarang!
          </p>
          <Link href="/skins" className="btn-primary inline-block">
            Lihat Koleksi Skin
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {purchases.map((purchase) => (
            <div key={purchase.id} className="card flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-surface-light overflow-hidden flex-shrink-0">
                {purchase.skin.images[0] ? (
                  <img
                    src={purchase.skin.images[0].url}
                    alt={purchase.skin.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-text-muted">
                    ?
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <Link
                  href={`/skins/${purchase.skin.id}`}
                  className="font-semibold hover:text-primary transition-colors truncate block"
                >
                  {purchase.skin.name}
                </Link>
                <div className="flex items-center gap-3 text-sm text-text-muted mt-1">
                  <span>{formatPrice(purchase.price)}</span>
                  <span>•</span>
                  <span>
                    {new Date(purchase.createdAt).toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                  <span>•</span>
                  <span
                    className={
                      purchase.downloaded ? "text-success" : "text-warning"
                    }
                  >
                    {purchase.downloaded ? "Sudah di-download" : "Belum di-download"}
                  </span>
                </div>
              </div>
              <button
                onClick={() =>
                  handleDownload(purchase.id, purchase.skin.name)
                }
                disabled={purchase.downloaded}
                className={`btn-primary text-sm flex items-center gap-2 ${
                  purchase.downloaded ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                <Download className="w-4 h-4" />
                {purchase.downloaded ? "Downloaded" : "Download"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

