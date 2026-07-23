import Link from "next/link";
import { Store } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface/50 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Store className="w-6 h-6 text-primary" />
              <span className="text-lg font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Aura Store
              </span>
            </Link>
            <p className="text-text-muted text-sm max-w-md">
              Toko skin Minecraft premium dengan kualitas terbaik. Dapatkan skin
              eksklusif untuk karakter Minecraft-mu. Pembayaran via QRIS aman & mudah.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Menu</h3>
            <ul className="space-y-2 text-sm text-text-muted">
              <li>
                <Link href="/skins" className="hover:text-text transition-colors">
                  Semua Skin
                </Link>
              </li>
              <li>
                <Link href="/testimonials" className="hover:text-text transition-colors">
                  Testimoni
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Bantuan</h3>
            <ul className="space-y-2 text-sm text-text-muted">
              <li>
                <Link href="/faq" className="hover:text-text transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <span className="cursor-default">Contact: @aurastore</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center text-sm text-text-muted">
          <p>&copy; {new Date().getFullYear()} Aura Store. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

