"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { ShoppingCart, Heart, User, LogOut, Menu, X, Store } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const user = session?.user as any;

  const navLinks = [
    { href: "/skins", label: "Skins" },
    { href: "/testimonials", label: "Testimoni" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <Store className="w-7 h-7 text-primary" />
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Aura Store
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-text-muted hover:text-text transition-colors"
              >
                {link.label}
              </Link>
            ))}

            {session ? (
              <>
                <Link
                  href="/cart"
                  className="relative text-text-muted hover:text-text transition-colors"
                >
                  <ShoppingCart className="w-5 h-5" />
                </Link>
                <Link
                  href="/wishlist"
                  className="relative text-text-muted hover:text-text transition-colors"
                >
                  <Heart className="w-5 h-5" />
                </Link>
                <div className="flex items-center gap-3">
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-2 text-sm text-text-muted hover:text-text transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                      {user?.image ? (
                        <img
                          src={user.image}
                          alt=""
                          className="w-8 h-8 rounded-full"
                        />
                      ) : (
                        <User className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    <span className="hidden lg:block">{user?.name || user?.email}</span>
                  </Link>
                  <button
                    onClick={() => signOut()}
                    className="btn-ghost p-2"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <Link href="/auth/login" className="btn-primary text-sm">
                Masuk
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden btn-ghost p-2"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "md:hidden border-b border-border overflow-hidden transition-all duration-200",
          isOpen ? "max-h-96" : "max-h-0"
        )}
      >
        <div className="px-4 py-3 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="block px-4 py-2 rounded-xl text-text-muted hover:text-text hover:bg-surface transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <div className="border-t border-border pt-2 mt-2">
            {session ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="block px-4 py-2 rounded-xl text-text-muted hover:text-text hover:bg-surface transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setIsOpen(false)}
                  className="block px-4 py-2 rounded-xl text-text-muted hover:text-text hover:bg-surface transition-colors"
                >
                  Keranjang
                </Link>
                <Link
                  href="/wishlist"
                  onClick={() => setIsOpen(false)}
                  className="block px-4 py-2 rounded-xl text-text-muted hover:text-text hover:bg-surface transition-colors"
                >
                  Wishlist
                </Link>
                <button
                  onClick={() => signOut()}
                  className="w-full text-left px-4 py-2 rounded-xl text-danger hover:bg-danger/10 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/auth/login"
                onClick={() => setIsOpen(false)}
                className="block px-4 py-2 rounded-xl text-primary hover:bg-primary/10 transition-colors font-medium"
              >
                Masuk
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

