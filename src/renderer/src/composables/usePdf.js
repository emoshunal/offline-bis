import html2canvas from 'html2canvas-pro'
import jsPDF from 'jspdf'
import { ref } from 'vue'

const PAGE_SIZES = {
    a4: [210, 297],
    short: [215.9, 279.4],
    long: [215.9, 330.2]
}

export function usePdfExport() {
    const busy = ref(false)

    const renderPdf = async (elementId, options = {}) => {
        const {
            format = 'long',
            orientation = 'portrait',
            margin = 10,
            scale = 2
        } = options

        const resolvedFormat = typeof format === 'string'
            ? (PAGE_SIZES[format.toLowerCase()] || PAGE_SIZES.a4)
            : format

        busy.value = true
        try {
            const el = document.getElementById(elementId)
            if (!el) throw new Error('Printable area not found')

            await new Promise(r => setTimeout(r, 200))

            const canvas = await html2canvas(el, {
                scale,
                useCORS: true,
                backgroundColor: '#fff'
            })

            const pdf = new jsPDF({
                orientation,
                unit: 'mm',
                format: resolvedFormat
            })

            const pageWidthMM = pdf.internal.pageSize.getWidth()
            const pageHeightMM = pdf.internal.pageSize.getHeight()

            const pxFullHeight = canvas.height
            const pxFullWidth = canvas.width
            const mmPerPx = (pageWidthMM - margin * 2) / pxFullWidth

            let renderedHeightPx = 0

            while (renderedHeightPx < pxFullHeight) {
                const pageCanvas = document.createElement('canvas')
                pageCanvas.width = pxFullWidth

                const sliceHeightPx = Math.min(
                    (pageHeightMM - margin * 2) / mmPerPx,
                    pxFullHeight - renderedHeightPx
                )

                pageCanvas.height = sliceHeightPx

                const ctx = pageCanvas.getContext('2d')
                ctx.drawImage(
                    canvas,
                    0,
                    renderedHeightPx,
                    pxFullWidth,
                    sliceHeightPx,
                    0,
                    0,
                    pxFullWidth,
                    sliceHeightPx
                )

                const imgData = pageCanvas.toDataURL('image/png')
                const imgHeightMM = sliceHeightPx * mmPerPx

                pdf.addImage(
                    imgData,
                    'PNG',
                    margin,
                    margin,
                    pageWidthMM - margin * 2,
                    imgHeightMM
                )

                renderedHeightPx += sliceHeightPx

                if (renderedHeightPx < pxFullHeight) pdf.addPage()
            }

            return pdf
        } catch (err) {
            console.error('PDF render failed:', err)
            alert('Error generating PDF.')
            return null
        } finally {
            busy.value = false
        }
    }


    const downloadPdf = async (elementId, filename = 'document.pdf', options = {}) => {
        const pdf = await renderPdf(elementId, options)
        if (!pdf) return
        pdf.save(filename)
    }


    // const printPdfWindows = async (elementId, options = {}) => {
    //     const pdf = await renderPdf(elementId, options)
    //     if (!pdf) return

    //     pdf.autoPrint()

    //     const pdfBlob = pdf.output('blob')
    //     const pdfUrl = URL.createObjectURL(pdfBlob)


    //     window.open(pdfUrl, '_blank')
    // }

    return {
        busy,
        downloadPdf,
    }
}
