import Link from "next/link";
import { ArrowRight, Shield, Sparkles, Zap, Store, CreditCard, Download } from "lucide-react";

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-secondary/20" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm text-primary-light mb-6">
              <Sparkles className="w-4 h-4" />
              Premium Minecraft Skins
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Upgrade Karakter
              <span className="block bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                Minecraft-mu
              </span>
            </h1>
            <p className="text-lg md:text-xl text-text-muted mb-8 max-w-xl mx-auto">
              Koleksi skin eksklusif dengan kualitas premium. Beli sekali, download
              langsung. Pembayaran via QRIS yang mudah & aman.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/skins" className="btn-primary text-lg inline-flex items-center gap-2 justify-center">
                Lihat Koleksi
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/testimonials" className="btn-secondary text-lg inline-flex items-center gap-2 justify-center">
                Lihat Testimoni
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Kenapa Aura Store?
          </h2>
          <p className="text-text-muted max-w-xl mx-auto">
            Kami menyediakan skin Minecraft berkualitas dengan pengalaman belanja
            yang mudah dan aman.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="card text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
              <Shield className="w-7 h-7 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Kualitas Premium</h3>
            <p className="text-text-muted text-sm">
              Skin dirancang dengan detail tinggi, cocok untuk karakter Minecraft
              impianmu.
            </p>
          </div>
          <div className="card text-center">
            <div className="w-14 h-14 rounded-2xl bg-secondary/20 flex items-center justify-center mx-auto mb-4">
              <Zap className="w-7 h-7 text-secondary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Instant Download</h3>
            <p className="text-text-muted text-sm">
              Setelah pembayaran berhasil, skin bisa langsung di-download dan
              digunakan.
            </p>
          </div>
          <div className="card text-center">
            <div className="w-14 h-14 rounded-2xl bg-accent/20 flex items-center justify-center mx-auto mb-4">
              <CreditCard className="w-7 h-7 text-accent" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Pembayaran QRIS</h3>
            <p className="text-text-muted text-sm">
              Bayar dengan QRIS via GoPay, OVO, Dana, ShopeePay, dan lainnya.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-surface/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Cara Belanja
            </h2>
            <p className="text-text-muted max-w-xl mx-auto">
              Hanya 3 langkah mudah untuk mendapatkan skin Minecraft impianmu.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-primary">
                1
              </div>
              <h3 className="text-lg font-semibold mb-2">Pilih Skin</h3>
              <p className="text-text-muted text-sm">
                Jelajahi koleksi skin premium kami dan pilih yang paling keren.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-secondary">
                2
              </div>
              <h3 className="text-lg font-semibold mb-2">Bayar via QRIS</h3>
              <p className="text-text-muted text-sm">
                Scan QRIS dan lakukan pembayaran. Status akan terupdate otomatis.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-accent">
                3
              </div>
              <h3 className="text-lg font-semibold mb-2">Download & Pakai</h3>
              <p className="text-text-muted text-sm">
                Download skin langsung dan gunakan di karakter Minecraft-mu.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="card bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20 text-center py-12">
          <h2 className="text-3xl font-bold mb-4">
            Siap Upgrade Karaktermu?
          </h2>
          <p className="text-text-muted mb-6 max-w-md mx-auto">
            Dapatkan skin eksklusif sekarang juga dan buat karaktermu terlihat
            lebih keren dari sebelumnya!
          </p>
          <Link href="/skins" className="btn-primary text-lg inline-flex items-center gap-2">
            Mulai Belanja
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}

