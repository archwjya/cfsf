"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Edit, Eye, Download, ImageIcon, Play } from "lucide-react";

interface ReportDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: any;
  onUpdateClick: () => void;
}

const statusColors = {
  Menunggu: "bg-yellow-100 text-yellow-800",
  "Dalam Proses": "bg-blue-100 text-blue-800",
  Selesai: "bg-green-100 text-green-800",
};

const urgencyColors = {
  rendah: "bg-gray-100 text-gray-800",
  sedang: "bg-orange-100 text-orange-800",
  tinggi: "bg-red-100 text-red-800",
  darurat: "bg-red-200 text-red-900",
};

export function ReportDetailModal({
  isOpen,
  onClose,
  report,
  onUpdateClick,
}: ReportDetailModalProps) {
  if (!report) return null;

  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<any>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return (
      Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
    );
  };

  const handleViewEvidence = (file: any) => {
    setSelectedFile(file);
    setEvidenceOpen(true);
  };

  const isBullyingReport = report.category === "Bullying/Perundungan";

  return (
    <>
      {/* Main Report Detail Modal */}
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isBullyingReport ? "Detail Laporan Bullying" : "Detail Laporan"}
            </DialogTitle>
            <DialogDescription>
              {isBullyingReport
                ? "Informasi lengkap tentang laporan perundungan"
                : "Informasi lengkap tentang laporan"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Basic Information */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="font-semibold">Kategori</Label>
                <p className="text-sm mt-1">{report.category}</p>
              </div>
              <div>
                <Label className="font-semibold">Kode Tracking</Label>
                <p className="text-sm mt-1 font-mono">{report.id}</p>
              </div>
              <div>
                <Label className="font-semibold">Judul</Label>
                <p className="text-sm mt-1">{report.title}</p>
              </div>
              <div>
                <Label className="font-semibold">Lokasi</Label>
                <p className="text-sm mt-1">
                  {report.location || "Tidak disebutkan"}
                </p>
              </div>
              {report.urgency && (
                <div>
                  <Label className="font-semibold">Tingkat Urgensi</Label>
                  <Badge
                    className={
                      urgencyColors[
                        report.urgency as keyof typeof urgencyColors
                      ]
                    }
                  >
                    {report.urgency}
                  </Badge>
                </div>
              )}
              <div>
                <Label className="font-semibold">Status Anonim</Label>
                <p className="text-sm mt-1">
                  {report.anonymous ? "Ya" : "Tidak"}
                </p>
              </div>
            </div>

            {/* Description */}
            <div>
              <Label className="font-semibold">Deskripsi</Label>
              <p className="text-sm mt-1 p-3 bg-gray-50 rounded-lg">
                {report.description}
              </p>
            </div>

            {/* Bullying Specific Details */}
            {isBullyingReport && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="font-semibold">Ada Luka?</Label>
                    <p className="text-sm mt-1">
                      {report.hasInjuries || "Tidak disebutkan"}
                    </p>
                  </div>
                  <div>
                    <Label className="font-semibold">Jenis Bullying</Label>
                    <p className="text-sm mt-1">
                      {report.bullyingType || "Tidak disebutkan"}
                    </p>
                  </div>
                  <div>
                    <Label className="font-semibold">Frekuensi</Label>
                    <p className="text-sm mt-1">
                      {report.frequency || "Tidak disebutkan"}
                    </p>
                  </div>
                </div>
                {report.witnesses && (
                  <div>
                    <Label className="font-semibold">Saksi</Label>
                    <p className="text-sm mt-1 p-3 bg-gray-50 rounded-lg">
                      {report.witnesses}
                    </p>
                  </div>
                )}
                {report.previousReports && (
                  <div>
                    <Label className="font-semibold">Laporan Sebelumnya</Label>
                    <p className="text-sm mt-1 p-3 bg-gray-50 rounded-lg">
                      {report.previousReports}
                    </p>
                  </div>
                )}
              </>
            )}

            {/* Evidence Files */}
            {report.evidenceFiles && report.evidenceFiles.length > 0 && (
              <div>
                <Label className="font-semibold">File Bukti</Label>
                <div className="mt-2 space-y-3">
                  {report.evidenceFiles.map((file: any, index: number) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        {file.type.startsWith("image/") ? (
                          <ImageIcon className="w-8 h-8 text-blue-500" />
                        ) : (
                          <Play className="w-8 h-8 text-green-500" />
                        )}
                        <div>
                          <p className="font-medium text-sm">{file.name}</p>
                          <p className="text-xs text-gray-500">
                            {formatFileSize(file.size)} • {file.type}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewEvidence(file)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Lihat
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            console.log("[v0] Downloading file:", file.name);
                            const link = document.createElement("a");
                            link.href = file.url;
                            link.download = file.name; // forces download with the given filename
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                          }}
                        >
                          <Download className="w-4 h-4 mr-1" />
                          Unduh
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Contact Information */}
            {!report.anonymous && report.contactInfo && (
              <div>
                <Label className="font-semibold">Informasi Kontak</Label>
                <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="font-medium">Nama:</span>{" "}
                      {report.contactInfo.name}
                    </div>
                    <div>
                      <span className="font-medium">Kelas:</span>{" "}
                      {report.contactInfo.class}
                    </div>
                    <div>
                      <span className="font-medium">Telepon:</span>{" "}
                      {report.contactInfo.phone}
                    </div>
                    <div>
                      <span className="font-medium">Email:</span>{" "}
                      {report.contactInfo.email}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Current Status */}
            <div>
              <Label className="font-semibold">Status Saat Ini</Label>
              <div className="mt-2 p-3 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Badge
                    className={
                      statusColors[report.status as keyof typeof statusColors]
                    }
                  >
                    {report.status}
                  </Badge>
                </div>
                {report.response && (
                  <p className="text-sm text-gray-600">{report.response}</p>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={onUpdateClick}>
              <Edit className="w-4 h-4 mr-2" />
              Update Laporan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Evidence Viewer Modal */}
      <Dialog open={evidenceOpen} onOpenChange={setEvidenceOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{selectedFile?.name}</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center">
            {selectedFile && (
              <>
                {selectedFile.type.startsWith("image/") && (
                  <img
                    src={selectedFile.url}
                    alt={selectedFile.name}
                    className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
                  />
                )}

                {selectedFile.type.startsWith("video/") && (
                  <video
                    src={selectedFile.url}
                    controls
                    className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
                  />
                )}

                {selectedFile.type === "application/pdf" && (
                  <iframe
                    src={selectedFile.url}
                    title={selectedFile.name}
                    className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
                  />
                )}

                {!selectedFile.type.startsWith("image/") &&
                  !selectedFile.type.startsWith("video/") &&
                  selectedFile.type !== "application/pdf" && (
                    <div className="p-6 text-center text-gray-600">
                      <p>Preview not available</p>
                      <Button
                        className="mt-3"
                        onClick={() => window.open(selectedFile.url, "_blank")}
                      >
                        Open File
                      </Button>
                    </div>
                  )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
