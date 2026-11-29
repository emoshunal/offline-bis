// composables/usePrintPdf.js
export function usePrintPdf() {

  const generatePdf = async (elementId) => {
    const el = document.getElementById(elementId)
    if (!el) throw new Error('Element not found: ' + elementId)

    // Clone the element for clean export
    const cloned = el.cloneNode(true)

    // Apply utilities
    autoInsertPageBreaks(cloned)
    await convertImagesToBase64(cloned)

    // Collect all stylesheets (including Tailwind)
    const css = Array.from(document.styleSheets)
      .map((ss) => {
        try {
          return Array.from(ss.cssRules)
            .map((r) => r.cssText)
            .join('\n')
        } catch {
          return ''
        }
      })
      .join('\n')

    const html = `
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            ${css}

            @media print {
              .page-break {
                page-break-before: always;
                break-before: page;
              }
              .avoid-break {
                page-break-inside: avoid;
                break-inside: avoid;
              }
            }
          </style>
        </head>
        <body>${cloned.outerHTML}</body>
      </html>
    `

    // Electron API to generate PDF buffer
    const pdfBuffer = await window.api.generatePdf(html)

    // Display PDF
    const blob = new Blob([pdfBuffer], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    window.open(url)
  }

  return { generatePdf }
}

/* --- UTILITIES USED BY THE FUNCTION --- */

async function convertImagesToBase64(element) {
  const imgs = element.querySelectorAll('img')
  for (const img of imgs) {
    if (!img.src.startsWith('data:')) {
      const res = await fetch(img.src)
      const blob = await res.blob()
      const reader = new FileReader()

      await new Promise((resolve) => {
        reader.onloadend = () => {
          img.src = reader.result
          resolve()
        }
        reader.readAsDataURL(blob)
      })
    }
  }
}

function autoInsertPageBreaks(element, maxHeight = 1200) {
  let totalHeight = 0
  const children = [...element.children]

  children.forEach((child) => {
    totalHeight += child.offsetHeight

    if (totalHeight > maxHeight) {
      const breaker = document.createElement('div')
      breaker.classList.add('page-break')
      child.parentNode.insertBefore(breaker, child)
      totalHeight = child.offsetHeight
    }
  })

  return element
}
