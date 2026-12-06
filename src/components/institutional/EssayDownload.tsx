import { recordDownload } from '@/lib/supabase/cms'
import { Download } from 'lucide-react'

export function isPdfFile(url: string) {
  return /\.pdf($|\?)/i.test(url)
}

export function EssayPreview({ url, title }: { url: string; title: string }) {
  if (isPdfFile(url)) {
    return (
      <iframe
        title={`Preview of ${title}`}
        src={`${url}#toolbar=0&navpanes=0`}
        className="mt-4 h-80 w-full rounded-xl border border-gold/30 bg-white"
      />
    )
  }
  return (
    <img
      src={url}
      alt=""
      className="mt-4 max-h-80 w-full rounded-xl border border-gold/30 object-contain"
    />
  )
}

export function EssayDownloadButton({
  url,
  title,
  entryId,
  className,
}: {
  url: string
  title: string
  entryId?: string
  className?: string
}) {
  async function download() {
    if (entryId) void recordDownload(entryId)
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error('download failed')
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = objectUrl
      link.download = `${title.replace(/[^\w\s-]+/g, '').trim() || 'essay'}${isPdfFile(url) ? '.pdf' : ''}`
      link.click()
      URL.revokeObjectURL(objectUrl)
    } catch {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <button type="button" onClick={() => void download()} className={className}>
      <Download className="h-4 w-4 shrink-0" aria-hidden />
      Download
    </button>
  )
}
