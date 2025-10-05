"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"

export function Header() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            {/* Logo and Title */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 relative">
                <Image
                  src="/images/kalam-kudus-logo.png"
                  alt="Kalam Kudus Logo"
                  width={64}
                  height={64}
                  className="object-contain"
                />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold" style={{ color: "#013773" }}>
                  LAPOR-OSIS
                </h1>
                <p className="text-sm md:text-base" style={{ color: "#013773" }}>
                  SMA Kalam Kudus Jayapura
                </p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              <Link href="/faq" className="font-medium transition-colors hover:opacity-70" style={{ color: "#013773" }}>
                FAQ
              </Link>
              <Link
                href="/informasi"
                className="font-medium transition-colors hover:opacity-70"
                style={{ color: "#013773" }}
              >
                informasi
              </Link>
              <Link
                href="/laporan"
                className="font-medium transition-colors hover:opacity-70"
                style={{ color: "#013773" }}
              >
                lihat laporan
              </Link>
              <Link
                href="/login"
                className="font-medium transition-colors hover:opacity-70"
                style={{ color: "#013773" }}
              >
                Admin
              </Link>
            </nav>

            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <button className="md:hidden p-2" style={{ color: "#013773" }}>
                  <div className="w-6 h-6 flex flex-col justify-center items-center">
                    <span className="bg-current block h-0.5 w-6 rounded-sm mb-1"></span>
                    <span className="bg-current block h-0.5 w-6 rounded-sm mb-1"></span>
                    <span className="bg-current block h-0.5 w-6 rounded-sm"></span>
                  </div>
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px] p-0 border-0">
                <div className="h-full" style={{ backgroundColor: "#013773" }}>
                  {/* Header section */}
                  <div className="p-6 border-b border-white/20">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 relative">
                        <Image
                          src="/images/kalam-kudus-logo.png"
                          alt="Kalam Kudus Logo"
                          width={48}
                          height={48}
                          className="object-contain"
                        />
                      </div>
                      <div>
                        <h2 className="text-white font-bold text-lg">LAPOR-OSIS</h2>
                        <p className="text-white/70 text-sm">SMA Kalam Kudus</p>
                      </div>
                    </div>
                  </div>

                  {/* Navigation links */}
                  <div className="p-6 space-y-4">
                    <Link
                      href="/faq"
                      className="block p-4 text-white hover:bg-white/10 rounded-lg transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      <div className="font-medium text-lg">FAQ</div>
                      <div className="text-white/70 text-sm">Pertanyaan Umum</div>
                    </Link>

                    <Link
                      href="/informasi"
                      className="block p-4 text-white hover:bg-white/10 rounded-lg transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      <div className="font-medium text-lg">Informasi</div>
                      <div className="text-white/70 text-sm">Tentang Lapor OSIS</div>
                    </Link>

                    <Link
                      href="/laporan"
                      className="block p-4 text-white hover:bg-white/10 rounded-lg transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      <div className="font-medium text-lg">Lihat Laporan</div>
                      <div className="text-white/70 text-sm">Cek Status Laporan</div>
                    </Link>

                    <Link
                      href="/login"
                      className="block p-4 text-white hover:bg-white/10 rounded-lg transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      <div className="font-medium text-lg">Admin</div>
                      <div className="text-white/70 text-sm">Panel Administrator</div>
                    </Link>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  )
}
