import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, MessageSquare, Shield, Users } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#013773" }}>
      <Header />

      <section className="py-16 px-4 relative overflow-hidden">
        {/* Hero section dots - scattered organic pattern */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Top-right cluster */}
          <div className="absolute top-0 right-0 w-96 h-96">
            {Array.from({ length: 120 }).map((_, i) => {
              const size = Math.random() * 6 + 2
              const x = Math.random() * 380
              const y = Math.random() * 380
              const opacity = Math.random() * 0.4 + 0.1
              return (
                <div
                  key={`hero-tr-${i}`}
                  className="absolute rounded-full"
                  style={{
                    backgroundColor: "#FFFFFF",
                    width: `${size}px`,
                    height: `${size}px`,
                    left: `${x}px`,
                    top: `${y}px`,
                    opacity: opacity,
                  }}
                />
              )
            })}
          </div>

          {/* Bottom-left cluster */}
          <div className="absolute bottom-0 left-0 w-80 h-80">
            {Array.from({ length: 100 }).map((_, i) => {
              const size = Math.random() * 5 + 1
              const x = Math.random() * 320
              const y = Math.random() * 320
              const opacity = Math.random() * 0.3 + 0.1
              return (
                <div
                  key={`hero-bl-${i}`}
                  className="absolute rounded-full"
                  style={{
                    backgroundColor: "#FFFFFF",
                    width: `${size}px`,
                    height: `${size}px`,
                    left: `${x}px`,
                    bottom: `${y}px`,
                    opacity: opacity,
                  }}
                />
              )
            })}
          </div>

          {/* Center scattered dots */}
          <div className="absolute top-1/4 left-1/3 w-64 h-48">
            {Array.from({ length: 40 }).map((_, i) => {
              const size = Math.random() * 4 + 1
              const x = Math.random() * 250
              const y = Math.random() * 180
              const opacity = Math.random() * 0.2 + 0.05
              return (
                <div
                  key={`hero-center-${i}`}
                  className="absolute rounded-full"
                  style={{
                    backgroundColor: "#FFFFFF",
                    width: `${size}px`,
                    height: `${size}px`,
                    left: `${x}px`,
                    top: `${y}px`,
                    opacity: opacity,
                  }}
                />
              )
            })}
          </div>
        </div>

        <div className="container mx-auto text-center max-w-4xl relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 text-balance">
            Suarakan Masalahmu untuk Sekolah yang Lebih Baik
          </h2>
          <p className="text-xl text-white/90 mb-8 text-pretty">
            Platform pelaporan resmi OSIS SMA Kalam Kudus Jayapura. Laporkan masalah, berikan saran, dan mari bersama
            membangun lingkungan sekolah yang nyaman untuk semua.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="text-lg px-8 bg-white hover:bg-gray-100" style={{ color: "#013773" }}>
              <Link href="/lapor">Buat Laporan</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="text-lg px-8 border-white text-white hover:bg-white bg-transparent"
              style={{ "--tw-border-opacity": "1", borderColor: "white" } as any}
            >
              <Link href="/laporan" className="hover:text-blue-800">
                Lihat Laporan
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 relative overflow-hidden">
        {/* Features section dots - different pattern */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Top-left flowing pattern */}
          <div className="absolute top-0 left-0 w-72 h-96">
            {Array.from({ length: 80 }).map((_, i) => {
              const size = Math.random() * 7 + 2
              const x = Math.random() * 280
              const y = Math.random() * 380
              const opacity = Math.random() * 0.35 + 0.1
              return (
                <div
                  key={`features-tl-${i}`}
                  className="absolute rounded-full"
                  style={{
                    backgroundColor: "#FFFFFF",
                    width: `${size}px`,
                    height: `${size}px`,
                    left: `${x}px`,
                    top: `${y}px`,
                    opacity: opacity,
                  }}
                />
              )
            })}
          </div>

          {/* Bottom-right flowing pattern */}
          <div className="absolute bottom-0 right-0 w-88 h-80">
            {Array.from({ length: 110 }).map((_, i) => {
              const size = Math.random() * 6 + 1
              const x = Math.random() * 350
              const y = Math.random() * 320
              const opacity = Math.random() * 0.4 + 0.1
              return (
                <div
                  key={`features-br-${i}`}
                  className="absolute rounded-full"
                  style={{
                    backgroundColor: "#FFFFFF",
                    width: `${size}px`,
                    height: `${size}px`,
                    right: `${x}px`,
                    bottom: `${y}px`,
                    opacity: opacity,
                  }}
                />
              )
            })}
          </div>

          {/* Middle scattered pattern */}
          <div className="absolute top-1/2 left-1/2 w-56 h-40 -translate-x-1/2 -translate-y-1/2">
            {Array.from({ length: 35 }).map((_, i) => {
              const size = Math.random() * 3 + 1
              const x = Math.random() * 220
              const y = Math.random() * 150
              const opacity = Math.random() * 0.15 + 0.05
              return (
                <div
                  key={`features-middle-${i}`}
                  className="absolute rounded-full"
                  style={{
                    backgroundColor: "#FFFFFF",
                    width: `${size}px`,
                    height: `${size}px`,
                    left: `${x}px`,
                    top: `${y}px`,
                    opacity: opacity,
                  }}
                />
              )
            })}
          </div>
        </div>

        <div className="container mx-auto relative z-10">
          <h3 className="text-3xl font-bold text-center mb-12 text-white">Mengapa Lapor OSIS?</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="text-center bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <div
                  className="mx-auto w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: "rgba(1, 55, 115, 0.1)" }}
                >
                  <Shield className="w-6 h-6" style={{ color: "#013773" }} />
                </div>
                <CardTitle style={{ color: "#013773" }}>Aman & Terpercaya</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription style={{ color: "#013773" }}>
                  Laporan Anda dijamin kerahasiaan dan ditangani langsung oleh pengurus OSIS yang terpercaya.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <div
                  className="mx-auto w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: "rgba(1, 55, 115, 0.1)" }}
                >
                  <MessageSquare className="w-6 h-6" style={{ color: "#013773" }} />
                </div>
                <CardTitle style={{ color: "#013773" }}>Mudah Digunakan</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription style={{ color: "#013773" }}>
                  Interface yang sederhana dan user-friendly memudahkan Anda untuk menyampaikan laporan dengan cepat.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <div
                  className="mx-auto w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: "rgba(1, 55, 115, 0.1)" }}
                >
                  <AlertCircle className="w-6 h-6" style={{ color: "#013773" }} />
                </div>
                <CardTitle style={{ color: "#013773" }}>Respon Cepat</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription style={{ color: "#013773" }}>
                  Tim OSIS berkomitmen memberikan tanggapan dan tindak lanjut yang cepat untuk setiap laporan yang
                  masuk.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <div
                  className="mx-auto w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: "rgba(1, 55, 115, 0.1)" }}
                >
                  <Users className="w-6 h-6" style={{ color: "#013773" }} />
                </div>
                <CardTitle style={{ color: "#013773" }}>Untuk Semua</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription style={{ color: "#013773" }}>
                  Terbuka untuk seluruh siswa, guru, dan staff SMA Kalam Kudus Jayapura untuk menciptakan lingkungan
                  yang harmonis.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 relative overflow-hidden">
        {/* CTA section dots - concentrated corner patterns */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Top corners concentrated */}
          <div className="absolute top-0 left-0 w-64 h-64">
            {Array.from({ length: 60 }).map((_, i) => {
              const size = Math.random() * 5 + 2
              const x = Math.random() * 250
              const y = Math.random() * 250
              const opacity = Math.random() * 0.3 + 0.1
              return (
                <div
                  key={`cta-tl-${i}`}
                  className="absolute rounded-full"
                  style={{
                    backgroundColor: "#FFFFFF",
                    width: `${size}px`,
                    height: `${size}px`,
                    left: `${x}px`,
                    top: `${y}px`,
                    opacity: opacity,
                  }}
                />
              )
            })}
          </div>

          <div className="absolute top-0 right-0 w-64 h-64">
            {Array.from({ length: 60 }).map((_, i) => {
              const size = Math.random() * 5 + 2
              const x = Math.random() * 250
              const y = Math.random() * 250
              const opacity = Math.random() * 0.3 + 0.1
              return (
                <div
                  key={`cta-tr-${i}`}
                  className="absolute rounded-full"
                  style={{
                    backgroundColor: "#FFFFFF",
                    width: `${size}px`,
                    height: `${size}px`,
                    right: `${x}px`,
                    top: `${y}px`,
                    opacity: opacity,
                  }}
                />
              )
            })}
          </div>

          {/* Bottom center flowing */}
          <div className="absolute bottom-0 left-1/4 w-96 h-48">
            {Array.from({ length: 70 }).map((_, i) => {
              const size = Math.random() * 4 + 1
              const x = Math.random() * 380
              const y = Math.random() * 180
              const opacity = Math.random() * 0.25 + 0.05
              return (
                <div
                  key={`cta-bc-${i}`}
                  className="absolute rounded-full"
                  style={{
                    backgroundColor: "#FFFFFF",
                    width: `${size}px`,
                    height: `${size}px`,
                    left: `${x}px`,
                    bottom: `${y}px`,
                    opacity: opacity,
                  }}
                />
              )
            })}
          </div>
        </div>

        <div className="container mx-auto text-center max-w-3xl relative z-10">
          <h3 className="text-3xl font-bold mb-6 text-white">Mulai Laporkan Masalahmu Sekarang</h3>
          <p className="text-lg text-white/80 mb-8">
            Setiap laporan yang Anda sampaikan adalah langkah menuju sekolah yang lebih baik. Mari bersama-sama
            membangun lingkungan belajar yang nyaman dan kondusif.
          </p>
          <Button asChild size="lg" className="text-lg px-8 bg-white hover:bg-gray-100" style={{ color: "#013773" }}>
            <Link href="/lapor">Buat Laporan Sekarang</Link>
          </Button>
        </div>
      </section>

      <footer className="bg-white/10 backdrop-blur-sm text-white py-8 px-4 relative overflow-hidden">
        {/* Footer dots - subtle bottom pattern */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-0 left-0 right-0 h-32">
            {Array.from({ length: 50 }).map((_, i) => {
              const size = Math.random() * 3 + 1
              const x = Math.random() * 100
              const y = Math.random() * 120
              const opacity = Math.random() * 0.2 + 0.05
              return (
                <div
                  key={`footer-${i}`}
                  className="absolute rounded-full"
                  style={{
                    backgroundColor: "#FFFFFF",
                    width: `${size}px`,
                    height: `${size}px`,
                    left: `${x}%`,
                    bottom: `${y}px`,
                    opacity: opacity,
                  }}
                />
              )
            })}
          </div>
        </div>

        <div className="container mx-auto text-center relative z-10">
          <div className="flex items-center justify-center gap-4 mb-4">
            <img src="/images/kalam-kudus-logo.png" alt="SMA Kalam Kudus Logo" className="w-12 h-12 object-contain" />
            <div>
              <h4 className="font-bold">LAPOR-OSIS</h4>
              <p className="text-sm opacity-90">SMA Kalam Kudus Jayapura</p>
            </div>
          </div>
          <p className="text-sm opacity-75">© 2025 OSIS SMA Kalam Kudus Jayapura. Semua hak dilindungi.</p>
        </div>
      </footer>
    </div>
  )
}
