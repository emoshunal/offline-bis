import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import barangayLogo from "../assets/barangay-logo.png"
import bagongPilipinasLogo from "../assets/Bagong_Pilipinas_logo.png"

function toTitleCase(str = "") {
  return str
    .toLowerCase()
    .replace(/\b\w/g, char => char.toUpperCase())
}

function formatName(resident, isHouseholdHead = false) {
  const last = toTitleCase(resident.last_name ?? "")
  const first = toTitleCase(resident.first_name ?? "")
  const middle = toTitleCase(resident.middle_name ?? "")
  let full = `${last}, ${first} ${middle}`.trim()

  if (!isHouseholdHead && resident.family_type === "Head") {
    full += " (Family Head)"
  }

  return full
}

export function exportHouseholdsToPDF(households) {
  const doc = new jsPDF({ orientation: "landscape" })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()

  // ================================
  // HEADER (logos + centered title)
  // ================================

  const logoSize = 22
  doc.addImage(barangayLogo, "PNG", 14, 8, logoSize, logoSize)
  doc.addImage(bagongPilipinasLogo, "PNG", pageWidth - 14 - logoSize, 8, logoSize, logoSize)

  //doc.text(title, (pageWidth - textWidth) / 2, 18)

  const headerLines = [
    "Republic of the Philippines",
    "Province of Pangasinan",
    "Municipality of San Fabian",
    "BARANGAY RABON",
    "",
    "HOUSEHOLD REPORT"
  ]

  doc.setFontSize(11)

  let currentY = 14
  headerLines.forEach(line => {
    const textWidth = doc.getTextWidth(line)
    doc.text(line, (pageWidth - textWidth) / 2, currentY)
    currentY += 6
  })

  doc.setLineWidth(0.5)
  doc.line(20, currentY, pageWidth - 20, currentY)

  households.forEach((household, index) => {
    const { families } = household
    const residents = families.flatMap(f => f.residents)

    const householdHead = residents.find(r => r.household_type === "Head")
    const householdHeadName = householdHead ? formatName(householdHead, true) : "N/A"

    const tableData = residents.map(res => {
      const isHead = res.household_type === "Head"
      const fullName = formatName(res, isHead)

      return [
        isHead ? fullName : "",
        !isHead ? fullName : "",
        res.gender ? toTitleCase(res.gender) : "",
        res.dob ?? "",
        res.benefits ? toTitleCase(res.benefits) : "",
        res.relationship_to_household_head ? toTitleCase(res.relationship_to_household_head) : ""
      ]
    })

    autoTable(doc, {
      startY: doc.lastAutoTable?.finalY ? doc.lastAutoTable.finalY + 10 : currentY + 8,
      margin: { top: 25, left: 20, right: 20, bottom: 20 },
      head: [[`Household #${index + 1} - Head: ${householdHeadName}`, "", "", "", "", ""]],
      body: tableData,
      theme: "grid",
      styles: { fontSize: 9 },
      headStyles: { fillColor: [240, 240, 240] },
      columnStyles: {
        0: { cellWidth: 55 },
        1: { cellWidth: 55 },
        2: { cellWidth: 22 },
        3: { cellWidth: 32 },
        4: { cellWidth: 32 },
        5: { cellWidth: 45 },
      },
    })

    if (doc.lastAutoTable.finalY > 180 && index < households.length - 1) {
      doc.addPage()
      addPageFooter()
    }
  })

  // ========================
  // PAGE FOOTER: PAGE NUMBER
  // ========================
  function addPageFooter() {
    const pageCount = doc.getNumberOfPages()
    doc.setFontSize(9)
    doc.text(`Page ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: "center" })
  }

  addPageFooter()
  doc.save("households.pdf")
}
