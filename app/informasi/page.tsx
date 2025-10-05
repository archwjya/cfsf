import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Shield, Clock, Users, CheckCircle, AlertTriangle, FileText } from "lucide-react"
import Link from "next/link"

export default function InformasiPage() {
  return (
    <div className="min-h-screen relative" style={{ backgroundColor: "#013773" }}>
      {/* Background dots pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Top section dots */}
        <div className="absolute top-10 left-10 w-2 h-2 bg-white rounded-full opacity-60"></div>
        <div className="absolute top-20 left-32 w-1 h-1 bg-white rounded-full opacity-40"></div>
        <div className="absolute top-16 right-20 w-3 h-3 bg-white rounded-full opacity-30"></div>
        <div className="absolute top-32 right-40 w-1.5 h-1.5 bg-white rounded-full opacity-50"></div>

        {/* Middle section dots */}
        <div className="absolute top-1/2 left-16 w-2.5 h-2.5 bg-white rounded-full opacity-40"></div>
        <div className="absolute top-1/2 right-24 w-1 h-1 bg-white rounded-full opacity-60"></div>
        <div className="absolute top-1/3 left-1/4 w-1.5 h-1.5 bg-white rounded-full opacity-30"></div>
        <div className="absolute top-2/3 right-1/3 w-2 h-2 bg-white rounded-full opacity-45"></div>

        {/* Bottom section dots */}
        <div className="absolute bottom-20 left-20 w-1 h-1 bg-white rounded-full opacity-50"></div>
        <div className="absolute bottom-32 right-16 w-2 h-2 bg-white rounded-full opacity-35"></div>
        <div className="absolute bottom-16 left-1/3 w-1.5 h-1.5 bg-white rounded-full opacity-40"></div>
        <div className="absolute bottom-24 right-1/4 w-1 h-1 bg-white rounded-full opacity-55"></div>
      </div>

      <Header />

      <div className="relative z-10 container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-20">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">Lapor OSIS</h1>
            <p className="text-xl md:text-2xl text-white/90 max-w-4xl mx-auto leading-relaxed">
              Sistem pelaporan digital yang aman dan terpercaya untuk melaporkan masalah, keluhan, atau saran di
              lingkungan SMA Kalam Kudus Jayapura
            </p>
          </div>

          {/* Main Features Grid */}
          <div className="grid lg:grid-cols-2 gap-12 mb-20">
            {/* What is Lapor OSIS */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
              <div className="flex items-center gap-3 mb-6">
                <FileText className="w-8 h-8 text-white" />
                <h2 className="text-2xl font-bold text-white">Apa itu Lapor OSIS?</h2>
              </div>
              <p className="text-white text-lg leading-relaxed mb-6">
                Lapor OSIS adalah platform digital yang memungkinkan siswa, guru, dan staff sekolah untuk melaporkan
                berbagai masalah atau memberikan saran secara anonim dan aman. Sistem ini dirancang untuk menciptakan
                lingkungan sekolah yang lebih baik dan responsif.
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-white">Pelaporan anonim dan aman</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-white">Tracking real-time dengan kode unik</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-white">Respon cepat dari pihak sekolah</span>
                </div>
              </div>
            </div>

            {/* Security & Privacy */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
              <div className="flex items-center gap-3 mb-6">
                <Shield className="w-8 h-8 text-white" />
                <h2 className="text-2xl font-bold text-white">Keamanan & Privasi</h2>
              </div>
              <p className="text-white text-lg leading-relaxed mb-6">
                Sistem Lapor OSIS melindungi privasi pelapor dengan sistem kode unik. Hanya yang memiliki kode laporan
                dan tim investigator yang dapat mengakses laporan untuk proses penindaklanjutan.
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-blue-600" />
                  <span className="text-white">
                    Hanya yang punya kode laporan dan tim investigator yang bisa akses laporan
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* How It Works */}
          <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-12 mb-20 border border-white/10">
            <h2 className="text-3xl font-bold text-white text-center mb-12">Cara Kerja Sistem</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-white">1</span>
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">Buat Laporan</h3>
                <p className="text-white/80">
                  Isi form laporan dengan detail masalah yang ingin dilaporkan. Semua data terenkripsi otomatis.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-white">2</span>
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">Dapatkan Kode</h3>
                <p className="text-white/80">
                  Sistem akan memberikan kode tracking unik untuk memantau status laporan Anda.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-white">3</span>
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">Pantau Progress</h3>
                <p className="text-white/80">
                  Gunakan kode tracking untuk melihat perkembangan penanganan laporan Anda.
                </p>
              </div>
            </div>
          </div>

          {/* Types of Reports */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 text-center">
              <AlertTriangle className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Bullying</h3>
              <p className="text-white/80 text-sm">Laporkan tindakan bullying atau intimidasi</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 text-center">
              <Users className="w-12 h-12 text-blue-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Fasilitas</h3>
              <p className="text-white/80 text-sm">Keluhan tentang fasilitas sekolah</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 text-center">
              <Clock className="w-12 h-12 text-green-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Akademik</h3>
              <p className="text-white/80 text-sm">Masalah terkait pembelajaran</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 text-center">
              <FileText className="w-12 h-12 text-purple-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Saran</h3>
              <p className="text-white/80 text-sm">Ide untuk perbaikan sekolah</p>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center bg-white/5 backdrop-blur-sm rounded-3xl p-12 border border-white/10">
            <h2 className="text-3xl font-bold text-white mb-6">Siap Membuat Laporan?</h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Suara Anda penting untuk menciptakan lingkungan sekolah yang lebih baik. Laporkan masalah atau berikan
              saran Anda sekarang.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-white text-blue-900 hover:bg-white/90 font-semibold px-8">
                <Link href="/lapor">Buat Laporan Sekarang</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white text-white hover:bg-white/10 px-8 bg-transparent"
              >
                <Link href="/laporan">Cek Status Laporan</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
