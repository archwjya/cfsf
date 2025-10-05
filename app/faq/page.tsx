import { Header } from "@/components/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { HelpCircle, MessageSquare, Shield, Clock } from "lucide-react"
import Link from "next/link"

const faqData = [
  {
    question: "Apa itu Lapor OSIS?",
    answer:
      "Lapor OSIS adalah platform digital yang dibuat oleh OSIS SMA Kalam Kudus Jayapura untuk memudahkan siswa, guru, dan staff sekolah melaporkan masalah atau memberikan saran demi terciptanya lingkungan sekolah yang lebih baik.",
  },
  {
    question: "Siapa saja yang bisa menggunakan platform ini?",
    answer:
      "Platform ini terbuka untuk seluruh civitas akademika SMA Kalam Kudus Jayapura, termasuk siswa, guru, staff, dan karyawan sekolah.",
  },
  {
    question: "Apakah laporan saya akan dirahasiakan?",
    answer:
      "Ya, kami menjamin kerahasiaan identitas pelapor. Anda juga dapat memilih untuk mengirim laporan secara anonim. Informasi pribadi Anda hanya akan diakses oleh pengurus OSIS yang berwenang.",
  },
  {
    question: "Berapa lama waktu yang dibutuhkan untuk menanggapi laporan?",
    answer:
      "Kami berkomitmen untuk menanggapi setiap laporan dalam waktu maksimal 3x24 jam. Untuk laporan dengan tingkat urgensi tinggi atau darurat, kami akan merespons lebih cepat.",
  },
  {
    question: "Jenis masalah apa saja yang bisa dilaporkan?",
    answer:
      "Anda dapat melaporkan berbagai jenis masalah seperti: fasilitas sekolah yang rusak, masalah kebersihan, keamanan, bullying/perundungan, masalah pembelajaran, ekstrakurikuler, kantin, perpustakaan, dan masalah lainnya yang berkaitan dengan lingkungan sekolah.",
  },
  {
    question: "Bagaimana cara melacak status laporan saya?",
    answer:
      "Setelah mengirim laporan, Anda akan mendapatkan ID laporan unik. Gunakan ID tersebut untuk melacak status laporan di halaman 'Lihat Laporan'. Status akan diperbarui secara real-time oleh tim OSIS.",
  },
  {
    question: "Apakah ada konsekuensi jika saya membuat laporan palsu?",
    answer:
      "Kami mengharapkan semua laporan dibuat dengan itikad baik. Laporan palsu atau yang dibuat dengan tujuan merugikan pihak lain akan ditindak sesuai dengan peraturan sekolah.",
  },
  {
    question: "Bagaimana jika laporan saya tidak ditanggapi?",
    answer:
      "Jika laporan Anda tidak mendapat tanggapan dalam waktu yang wajar, Anda dapat menghubungi langsung pengurus OSIS atau guru pembimbing OSIS untuk menanyakan status laporan Anda.",
  },
  {
    question: "Bisakah saya mengedit laporan setelah dikirim?",
    answer:
      "Saat ini, laporan yang sudah dikirim tidak dapat diedit. Jika ada informasi tambahan yang perlu disampaikan, Anda dapat membuat laporan baru atau menghubungi pengurus OSIS secara langsung.",
  },
  {
    question: "Apakah platform ini tersedia 24/7?",
    answer:
      "Ya, platform Lapor OSIS dapat diakses 24 jam sehari, 7 hari seminggu. Namun, tanggapan dari tim OSIS akan diberikan pada jam kerja sekolah (Senin-Jumat, 07:00-15:00).",
  },
]

export default function FAQPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#013773" }}>
      {/* White dots pattern for FAQ page */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Top left corner dots */}
        <div className="absolute top-8 left-8">
          {[...Array(12)].map((_, i) => (
            <div
              key={`tl-${i}`}
              className="absolute rounded-full bg-white"
              style={{
                width: `${Math.random() * 8 + 4}px`,
                height: `${Math.random() * 8 + 4}px`,
                left: `${Math.random() * 120}px`,
                top: `${Math.random() * 120}px`,
                opacity: Math.random() * 0.6 + 0.3,
              }}
            />
          ))}
        </div>

        {/* Top right corner dots */}
        <div className="absolute top-8 right-8">
          {[...Array(15)].map((_, i) => (
            <div
              key={`tr-${i}`}
              className="absolute rounded-full bg-white"
              style={{
                width: `${Math.random() * 10 + 3}px`,
                height: `${Math.random() * 10 + 3}px`,
                right: `${Math.random() * 140}px`,
                top: `${Math.random() * 140}px`,
                opacity: Math.random() * 0.5 + 0.2,
              }}
            />
          ))}
        </div>

        {/* Bottom left corner dots */}
        <div className="absolute bottom-8 left-8">
          {[...Array(10)].map((_, i) => (
            <div
              key={`bl-${i}`}
              className="absolute rounded-full bg-white"
              style={{
                width: `${Math.random() * 6 + 5}px`,
                height: `${Math.random() * 6 + 5}px`,
                left: `${Math.random() * 100}px`,
                bottom: `${Math.random() * 100}px`,
                opacity: Math.random() * 0.4 + 0.3,
              }}
            />
          ))}
        </div>

        {/* Bottom right corner dots */}
        <div className="absolute bottom-8 right-8">
          {[...Array(13)].map((_, i) => (
            <div
              key={`br-${i}`}
              className="absolute rounded-full bg-white"
              style={{
                width: `${Math.random() * 9 + 4}px`,
                height: `${Math.random() * 9 + 4}px`,
                right: `${Math.random() * 130}px`,
                bottom: `${Math.random() * 130}px`,
                opacity: Math.random() * 0.5 + 0.2,
              }}
            />
          ))}
        </div>
      </div>

      <Header />

      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-12">
            <div className="mx-auto w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-6">
              <HelpCircle className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold mb-4 text-white">Frequently Asked Questions</h1>
            <p className="text-xl text-white/80">
              Temukan jawaban untuk pertanyaan yang sering diajukan tentang platform Lapor OSIS
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card className="text-center bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <MessageSquare className="w-8 h-8 text-primary mx-auto mb-2" />
                <CardTitle className="text-lg">Buat Laporan</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="mb-4">
                  Laporkan masalah atau berikan saran untuk sekolah yang lebih baik
                </CardDescription>
                <Button asChild className="w-full">
                  <Link href="/lapor">Buat Laporan</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="text-center bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <Shield className="w-8 h-8 text-primary mx-auto mb-2" />
                <CardTitle className="text-lg">Lihat Status</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="mb-4">
                  Cek status dan perkembangan laporan yang telah Anda kirim
                </CardDescription>
                <Button asChild variant="outline" className="w-full bg-transparent">
                  <Link href="/laporan">Lihat Laporan</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="text-center bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <Clock className="w-8 h-8 text-primary mx-auto mb-2" />
                <CardTitle className="text-lg">Informasi</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="mb-4">
                  Pelajari lebih lanjut tentang OSIS dan program-program kami
                </CardDescription>
                <Button asChild variant="outline" className="w-full bg-transparent">
                  <Link href="/informasi">Lihat Info</Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* FAQ Accordion */}
          <Card className="bg-white/95 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-2xl">Pertanyaan yang Sering Diajukan</CardTitle>
              <CardDescription>
                Jika pertanyaan Anda tidak terjawab di sini, jangan ragu untuk menghubungi kami
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {faqData.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
                    <AccordionContent className="text-gray-700">{faq.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>

          {/* Contact Section */}
          <Card className="mt-8 bg-white/95 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Masih Ada Pertanyaan?</CardTitle>
              <CardDescription>Tim OSIS siap membantu Anda. Hubungi kami melalui kontak di bawah ini.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2 text-gray-800">Kontak OSIS</h4>
                  <p className="text-sm text-gray-700 mb-1">Email: osis@kalamkudusjayapura.sch.id</p>
                  <p className="text-sm text-gray-700 mb-1">WhatsApp: +62 812-3456-7890</p>
                  <p className="text-sm text-gray-700">Instagram: @osissmaxtalku</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-gray-800">Jam Operasional</h4>
                  <p className="text-sm text-gray-700 mb-1">Senin - Jumat: 07:00 - 15:00</p>
                  <p className="text-sm text-gray-700 mb-1">Sabtu: 07:00 - 12:00</p>
                  <p className="text-sm text-gray-700">Minggu: Tutup</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
