import * as React from 'react'
import {
  PDFViewer,
  PDFDownloadLink,
  Document as ReactPdfDocument,
  Page as ReactPdfPage,
  Text as ReactPdfText,
  View as ReactPdfView,
  Image as ReactPdfImage,
  StyleSheet as ReactPdfStyleSheet,
  Font as ReactPdfFont,
} from '@react-pdf/renderer'

interface DocumentPreviewProps {
  children: React.ReactElement
  fileName?: string
  type?: 'pdf' | 'docx'
  mode?: 'preview' | 'download'
  className?: string
  downloadText?: string | React.ReactNode
  loadingText?: string | React.ReactNode
}

/**
 * A wrapper component for rendering documents (PDF/DOCX) in the browser.
 * It supports showing a live preview iframe or a download button.
 */
export function DocumentPreview({
  children,
  fileName = 'document.pdf',
  type = 'pdf',
  mode = 'preview',
  className = 'w-full min-h-[600px] border rounded-md',
  downloadText = 'Download PDF',
  loadingText = 'Menyiapkan Dokumen...',
}: DocumentPreviewProps) {
  if (type !== 'pdf') {
    return <div className="p-4 border border-dashed rounded-md text-gray-500">Format {type} belum didukung.</div>
  }

  if (mode === 'download') {
    return (
      <PDFDownloadLink document={children} fileName={fileName} className={className}>
        {({ loading }) => (loading ? loadingText : downloadText)}
      </PDFDownloadLink>
    )
  }

  // mode === 'preview'
  return (
    <PDFViewer className={className} showToolbar={true}>
      {children}
    </PDFViewer>
  )
}

// Export the primitive blocks for building the document structure
export const Document = ReactPdfDocument
export const Page = ReactPdfPage
export const View = ReactPdfView
export const Text = ReactPdfText
export const Image = ReactPdfImage
export const StyleSheet = ReactPdfStyleSheet
export const Font = ReactPdfFont
export const PdfFont = ReactPdfFont
export const DocumentFont = ReactPdfFont

