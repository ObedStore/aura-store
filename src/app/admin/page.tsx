"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Package,
  DollarSign,
  Users,
  TrendingUp,
  Plus,
  Loader2,
  Trash2,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface AdminStats {
  totalSkins: number;
  totalSales: number;
  totalRevenue: number;
  totalUsers: number;
  recentSales: {
    id: string;
    price: number;
    createdAt: string;
    skin: { name: string };
    user: { name: string | null; email: string };
  }[];
}

export default function AdminPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const user = session?.user as any;

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Create skin form
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    skinData: "",
    imageUrl: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user && user.role !== "ADMIN") {
      router.push("/");
      return;
    }
    if (user?.role === "ADMIN") {
      fetchStats();
    }
  }, [user, router]);

  async function fetchStats() {
    try {
      const [skinsRes, purchasesRes] = await Promise.all([
        fetch("/api/skins?soldOut=true&limit=100"),
        fetch("/api/purchases"),
      ]);

      const skinsData = await skinsRes.json();
      const purchasesData = await purchasesRes.json();

      if (skinsData.success && purchasesData.success) {
        const totalSkins = skinsData.data.skins.length;
        const soldSkins = skinsData.data.skins.filter(
          (s: any) => s.sold
        ).length;
        const totalRevenue = purchasesData.data.reduce(
          (sum: number, p: any) => sum + p.price,
          0
        );

        setStats({
          totalSkins,
          totalSales: soldSkins,
          totalRevenue,
          totalUsers: 0,
          recentSales: purchasesData.data.slice(0, 10),
        });
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateSkin(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/skins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          price: form.price,
          category: form.category,
          skinData: form.skinData,
          images: form.imageUrl ? [form.imageUrl] : [],
        }),
      });

      const data = await res.json();
      if (data.success) {
        setShowForm(false);
        setForm({
          name: "",
          description: "",
          price: "",
          category: "",
          skinData: "",
          imageUrl: "",
        });
        fetchStats();
      } else {
        alert(data.error || "Gagal membuat skin");
      }
    } catch (error) {
      alert("Terjadi kesalahan");
    } finally {
      setIsSubmitting(false);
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
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Tambah Skin
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Package className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.totalSkins || 0}</p>
              <p className="text-sm text-text-muted">Total Skin</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-success/20 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.totalSales || 0}</p>
              <p className="text-sm text-text-muted">Terjual</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {formatPrice(stats?.totalRevenue || 0)}
              </p>
              <p className="text-sm text-text-muted">Pendapatan</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
              <Users className="w-6 h-6 text-secondary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.totalUsers || 0}</p>
              <p className="text-sm text-text-muted">User</p>
            </div>
          </div>
        </div>
      </div>

      {/* Create Skin Form */}
      {showForm && (
        <div className="card mb-8">
          <h2 className="text-xl font-bold mb-4">Tambah Skin Baru</h2>
          <form onSubmit={handleCreateSkin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Nama Skin *
              </label>
              <input
                type="text"
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Deskripsi
              </label>
              <textarea
                className="input min-h-[80px]"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Harga (Rp) *
                </label>
                <input
                  type="number"
                  className="input"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                  min="1000"
                  step="1000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Kategori
                </label>
                <input
                  type="text"
                  className="input"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  placeholder="contoh: PvP, Parkour, dll"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Image URL (preview)
              </label>
              <input
                type="url"
                className="input"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://example.com/skin.png"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">
                File Skin (Base64) *
              </label>
              <textarea
                className="input min-h-[120px] font-mono text-xs"
                value={form.skinData}
                onChange={(e) =>
                  setForm({ ...form, skinData: e.target.value })
                }
                required
                placeholder="Base64 encoded PNG..."
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary"
              >
                {isSubmitting ? "Menyimpan..." : "Simpan Skin"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-secondary"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Recent Sales */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">Penjualan Terbaru</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-2 text-text-muted font-medium">
                  Skin
                </th>
                <th className="text-left py-3 px-2 text-text-muted font-medium">
                  Pembeli
                </th>
                <th className="text-left py-3 px-2 text-text-muted font-medium">
                  Harga
                </th>
                <th className="text-left py-3 px-2 text-text-muted font-medium">
                  Tanggal
                </th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentSales.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="text-center py-8 text-text-muted"
                  >
                    Belum ada penjualan
                  </td>
                </tr>
              ) : (
                stats?.recentSales.map((sale) => (
                  <tr key={sale.id} className="border-b border-border/50">
                    <td className="py-3 px-2">{sale.skin.name}</td>
                    <td className="py-3 px-2">
                      {sale.user.name || sale.user.email}
                    </td>
                    <td className="py-3 px-2 text-primary font-medium">
                      {formatPrice(sale.price)}
                    </td>
                    <td className="py-3 px-2 text-text-muted">
                      {new Date(sale.createdAt).toLocaleDateString("id-ID")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

