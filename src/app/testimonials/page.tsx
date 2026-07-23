"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star, Quote, Loader2, ShieldCheck } from "lucide-react";

interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: { id: string; name: string | null; image: string | null };
  skin: {
    id: string;
    name: string;
    sold: boolean;
  };
}

export default function TestimonialsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAllReviews();
  }, []);

  async function fetchAllReviews() {
    try {
      // Fetch all reviews by getting all skins first
      const skinsRes = await fetch("/api/skins?soldOut=true&limit=50");
      const skinsData = await skinsRes.json();

      if (skinsData.success) {
        const allReviews: Review[] = [];

        for (const skin of skinsData.data.skins) {
          const reviewRes = await fetch(`/api/reviews?skinId=${skin.id}`);
          const reviewData = await reviewRes.json();
          if (reviewData.success) {
            reviewData.data.forEach((r: any) => {
              allReviews.push({
                ...r,
                skin: { id: skin.id, name: skin.name, sold: skin.sold },
              });
            });
          }
        }

        setReviews(allReviews.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ));
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setIsLoading(false);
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
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">Testimoni</h1>
        <p className="text-text-muted max-w-xl mx-auto">
          Lihat apa kata pembeli tentang skin-skin premium di Aura Store
        </p>
      </div>

      {/* Sold Out Notifications */}
      {reviews.some((r) => r.skin.sold) && (
        <div className="card bg-primary/10 border-primary/20 mb-8">
          <div className="flex items-start gap-4">
            <ShieldCheck className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold mb-2">Sold Out Updates</h3>
              <div className="space-y-1">
                {[
                  ...new Set(
                    reviews
                      .filter((r) => r.skin.sold)
                      .map((r) => r.skin.name)
                  ),
                ].map((skinName) => (
                  <p key={skinName} className="text-sm text-text-muted">
                    🔴 <span className="text-primary font-medium">{skinName}</span>{" "}
                    sudah terjual!
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="text-center py-20">
          <Quote className="w-12 h-12 text-text-muted mx-auto mb-4" />
          <p className="text-text-muted mb-4">
            Belum ada testimoni. Jadilah yang pertama!
          </p>
          <Link href="/skins" className="btn-primary inline-block">
            Lihat Koleksi Skin
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review) => (
            <div key={review.id} className="card">
              <div className="flex items-center gap-3 mb-4">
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
                  <p className="font-medium text-sm">
                    {review.user.name || "Anonymous"}
                  </p>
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

              <Quote className="w-5 h-5 text-primary/30 mb-2" />
              <p className="text-sm text-text-muted mb-3">{review.comment}</p>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <Link
                  href={`/skins/${review.skin.id}`}
                  className="text-xs text-primary hover:underline"
                >
                  {review.skin.name}
                  {review.skin.sold && (
                    <span className="ml-1 badge-danger text-[10px]">
                      Sold Out
                    </span>
                  )}
                </Link>
                <span className="text-xs text-text-muted">
                  {new Date(review.createdAt).toLocaleDateString("id-ID")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

