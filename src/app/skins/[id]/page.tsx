"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  Star,
  ShoppingCart,
  Heart,
  Download,
  Loader2,
  Clock,
  CheckCircle2,
  XCircle,
  CreditCard,
} from "lucide-react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

interface SkinDetail {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string | null;
  sold: boolean;
  averageRating: number;
  skinData: string | null;
  images: { id: string; url: string }[];
  reviews: {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    user: { id: string; name: string | null; image: string | null };
  }[];
  _count: { reviews: number; purchases: number };
}

export default function SkinDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user as any;

  const [skin, setSkin] = useState<SkinDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isInCart, setIsInCart] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [purchaseId, setPurchaseId] = useState<string | null>(null);

  // Payment states
  const [showPayment, setShowPayment] = useState(false);
  const [qrImage, setQrImage] = useState("");
  const [depositId, setDepositId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [isDownloading, setIsDownloading] = useState(false);

  // Review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    fetchSkin();
    if (session) {
      checkUserStatus();
    }
  }, [id, session]);

  async function fetchSkin() {
    try {
      const res = await fetch(`/api/skins/${id}`);
      const data = await res.json();
      if (data.success) {
        setSkin(data.data);
      }
    } catch (error) {
      console.error("Fetch skin error:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function checkUserStatus() {
    const [cartRes, wishlistRes, purchasesRes] = await Promise.all([
      fetch("/api/cart"),
      fetch("/api/wishlist"),
      fetch("/api/purchases"),
    ]);

    const cartData = await cartRes.json();
    const wishlistData = await wishlistRes.json();
    const purchasesData = await purchasesRes.json();

    if (cartData.success) {
      setIsInCart(cartData.data.some((item: any) => item.skinId === id));
    }
    if (wishlistData.success) {
      setIsInWishlist(wishlistData.data.some((item: any) => item.skinId === id));
    }
    if (purchasesData.success) {
      const purchase = purchasesData.data.find((p: any) => p.skinId === id);
      if (purchase) {
        setHasPurchased(true);
        setPurchaseId(purchase.id);
      }
    }
  }

  async function handleBuy() {
    if (!session) {
      router.push("/auth/login");
      return;
    }

    setShowPayment(true);
    setPaymentStatus("pending");

    try {
      // Create deposit via Rams API
      const depositRes = await fetch("/api/rams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skinId: id, amount: skin?.price }),
      });

      const depositData = await depositRes.json();
      if (!depositData.success) throw new Error("Failed to create deposit");

      setQrImage(depositData.data.qrImage);
      setDepositId(depositData.data.depositId);

      // Poll for payment status
      const pollInterval = setInterval(async () => {
        const statusRes = await fetch(
          `/api/rams?depositId=${depositData.data.depositId}`
        );
        const statusData = await statusRes.json();

        if (
          statusData.success &&
          (statusData.data.status === "success" ||
            statusData.data.status === "already")
        ) {
          clearInterval(pollInterval);

          // Create purchase
          const purchaseRes = await fetch("/api/purchases", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              skinId: id,
              depositId: depositData.data.depositId,
            }),
          });

          const purchaseData = await purchaseRes.json();
          if (purchaseData.success) {
            setPaymentStatus("success");
            setHasPurchased(true);
            setPurchaseId(purchaseData.data.id);
            setSkin((prev) => (prev ? { ...prev, sold: true } : prev));
          }
        }
      }, 5000);

      // Stop polling after 5 minutes
      setTimeout(() => clearInterval(pollInterval), 300000);
    } catch (error) {
      setPaymentStatus("error");
    }
  }

  async function handleDownload() {
    if (!purchaseId) return;
    setIsDownloading(true);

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
      a.download = `${skin?.name}.png`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert("Gagal download skin");
    } finally {
      setIsDownloading(false);
    }
  }

  async function handleAddReview(e: React.FormEvent) {
    e.preventDefault();
    if (!session) return;
    setIsSubmittingReview(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skinId: id, rating, comment }),
      });

      const data = await res.json();
      if (data.success) {
        setComment("");
        setRating(5);
        fetchSkin();
      }
    } catch (error) {
      console.error("Submit review error:", error);
    } finally {
      setIsSubmittingReview(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!skin) {
    return (
      <div className="text-center py-20">
        <p className="text-text-muted">Skin tidak ditemukan</p>
        <Link href="/skins" className="btn-primary mt-4 inline-block">
          Kembali
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => router.back()}
        className="btn-ghost inline-flex items-center gap-2 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          <div className="aspect-square rounded-2xl bg-surface-light overflow-hidden mb-4">
            {skin.images[selectedImage] ? (
              <img
                src={skin.images[selectedImage].url}
                alt={skin.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-text-muted text-lg">
                Preview Skin
              </div>
            )}
          </div>
          {skin.images.length > 1 && (
            <div className="flex gap-2">
              {skin.images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImage(i)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-colors ${
                    i === selectedImage ? "border-primary" : "border-transparent"
                  }`}
                >
                  <img
                    src={img.url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          {skin.sold && (
            <div className="badge-danger mb-4">Sold Out</div>
          )}

          <h1 className="text-3xl font-bold mb-2">{skin.name}</h1>

          {skin.category && (
            <span className="badge-primary mb-4 inline-block">{skin.category}</span>
          )}

          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1">
              <Star className="w-5 h-5 text-accent fill-accent" />
              <span className="font-medium">
                {skin.averageRating > 0
                  ? skin.averageRating.toFixed(1)
                  : "Belum ada rating"}
              </span>
              <span className="text-text-muted text-sm">
                ({skin._count.reviews} review)
              </span>
            </div>
            <span className="text-text-muted">
              {skin._count.purchases} terjual
            </span>
          </div>

          <p className="text-text-muted mb-6">
            {skin.description || "Tidak ada deskripsi"}
          </p>

          <div className="text-3xl font-bold text-primary mb-6">
            {formatPrice(skin.price)}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            {hasPurchased ? (
              <button
                onClick={handleDownload}
                disabled={isDownloading}
                className="btn-primary flex items-center justify-center gap-2"
              >
                {isDownloading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Download className="w-5 h-5" />
                )}
                {isDownloading ? "Mengunduh..." : "Download Skin"}
              </button>
            ) : skin.sold ? (
              <button disabled className="btn-primary opacity-50 cursor-not-allowed">
                Sold Out
              </button>
            ) : session ? (
              <button
                onClick={handleBuy}
                disabled={paymentStatus === "pending"}
                className="btn-primary flex items-center justify-center gap-2"
              >
                <CreditCard className="w-5 h-5" />
                {paymentStatus === "pending" ? "Memproses..." : "Beli Sekarang"}
              </button>
            ) : (
              <Link href="/auth/login" className="btn-primary text-center">
                Masuk untuk Membeli
              </Link>
            )}

            <div className="flex gap-3">
              {session && (
                <>
                  <button
                    onClick={() => {
                      fetch("/api/cart", {
                        method: isInCart ? "DELETE" : "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ skinId: id }),
                      });
                      setIsInCart(!isInCart);
                    }}
                    className={`btn-secondary flex-1 flex items-center justify-center gap-2 ${
                      isInCart ? "border-primary text-primary" : ""
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    {isInCart ? "Di Keranjang" : "Tambah ke Keranjang"}
                  </button>
                  <button
                    onClick={() => {
                      fetch("/api/wishlist", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ skinId: id }),
                      });
                      setIsInWishlist(!isInWishlist);
                    }}
                    className={`btn-secondary flex-1 flex items-center justify-center gap-2 ${
                      isInWishlist ? "border-danger text-danger" : ""
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isInWishlist ? "fill-danger" : ""
                      }`}
                    />
                    {isInWishlist ? "Di Wishlist" : "Wishlist"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="card max-w-md w-full">
            {paymentStatus === "pending" && (
              <div className="text-center">
                <h3 className="text-xl font-bold mb-4">Pembayaran QRIS</h3>
                {qrImage && (
                  <img
                    src={qrImage}
                    alt="QRIS"
                    className="w-64 h-64 mx-auto mb-4 rounded-xl"
                  />
                )}
                <div className="flex items-center justify-center gap-2 text-accent mb-4">
                  <Clock className="w-5 h-5 animate-pulse" />
                  <span>Menunggu pembayaran...</span>
                </div>
                <p className="text-sm text-text-muted mb-2">
                  Scan QRIS di atas untuk membayar
                </p>
                <p className="text-lg font-bold text-primary">
                  {formatPrice(skin?.price || 0)}
                </p>
                <button
                  onClick={() => {
                    setShowPayment(false);
                    setPaymentStatus("idle");
                  }}
                  className="btn-ghost mt-4"
                >
                  Batal
                </button>
              </div>
            )}

            {paymentStatus === "success" && (
              <div className="text-center">
                <CheckCircle2 className="w-16 h-16 text-success mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Pembayaran Berhasil!</h3>
                <p className="text-text-muted mb-4">
                  Skin "{skin?.name}" berhasil dibeli. Download sekarang!
                </p>
                <button
                  onClick={handleDownload}
                  className="btn-primary flex items-center justify-center gap-2 mx-auto"
                >
                  <Download className="w-5 h-5" />
                  Download Skin
                </button>
                <button
                  onClick={() => setShowPayment(false)}
                  className="btn-ghost mt-2 w-full"
                >
                  Tutup
                </button>
              </div>
            )}

            {paymentStatus === "error" && (
              <div className="text-center">
                <XCircle className="w-16 h-16 text-danger mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Pembayaran Gagal</h3>
                <p className="text-text-muted mb-4">
                  Terjadi kesalahan. Silakan coba lagi.
                </p>
                <button
                  onClick={() => {
                    setShowPayment(false);
                    setPaymentStatus("idle");
                  }}
                  className="btn-primary"
                >
                  Tutup
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reviews */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6">
          Review ({skin._count.reviews})
        </h2>

        {hasPurchased && !skin.reviews.some((r) => r.user.id === user?.id) && (
          <form onSubmit={handleAddReview} className="card mb-6">
            <h3 className="font-semibold mb-4">Tulis Review</h3>
            <div className="flex items-center gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= rating
                        ? "text-accent fill-accent"
                        : "text-text-muted"
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              placeholder="Bagaimana pendapatmu tentang skin ini?"
              className="input mb-4 min-h-[100px]"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            />
            <button
              type="submit"
              disabled={isSubmittingReview}
              className="btn-primary"
            >
              {isSubmittingReview ? "Mengirim..." : "Kirim Review"}
            </button>
          </form>
        )}

        <div className="space-y-4">
          {skin.reviews.map((review) => (
            <div key={review.id} className="card">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  {review.user.image ? (
                    <img
                      src={review.user.image}
                      alt=""
                      className="w-10 h-10 rounded-full"
                    />
                  ) : (
                    <span className="text-sm font-medium text-primary">
                      {review.user.name?.charAt(0) || "U"}
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-medium text-sm">{review.user.name || "Anonymous"}</p>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3 h-3 text-accent fill-accent"
                      />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-sm text-text-muted">{review.comment}</p>
            </div>
          ))}

          {skin.reviews.length === 0 && (
            <p className="text-text-muted text-center py-8">
              Belum ada review untuk skin ini
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

