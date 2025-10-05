import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface EvidenceFile {
  name: string
  size: number
  type: string
  url: string
}

interface EvidenceViewerProps {
  file: EvidenceFile | null
  open: boolean
  onClose: () => void
}

export function EvidenceViewer({ file, open, onClose }: EvidenceViewerProps) {
  const ViewerContent = () => {
    if (!file) return null

    if (file.type.startsWith("image/")) {
      return <img src={file.url} alt={file.name} className="max-h-[70vh] rounded-xl shadow" />
    }

    if (file.type.startsWith("video/")) {
      return <video src={file.url} controls className="w-full max-h-[70vh] rounded-xl shadow" />
    }

    if (file.type === "application/pdf") {
      return <iframe src={file.url} title={file.name} className="w-full h-[70vh] rounded-xl shadow" />
    }

    return (
      <div className="p-6 text-center text-gray-600">
        <p>Preview not available</p>
        <Button className="mt-3" onClick={() => window.open(file.url, "_blank")}>
          Open File
        </Button>
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{file?.name}</DialogTitle>
        </DialogHeader>
        <div className="flex justify-center">{ViewerContent()}</div>
        <div className="flex justify-end mt-4">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
