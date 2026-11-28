import * as XLSX from "xlsx";

// Capitalize
function toTitleCase(str = "") {
    return str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

// Compute age from DOB
function computeAge(dob) {
    if (!dob) return "";
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
}

export function exportHouseholdsToExcel(households = []) {
    const sheetData = [];
    let totalMembers = 0;
    let totalHouseholdHeads = 0;

    households.forEach(hh => {
        const residents = hh.families?.flatMap(f => f.residents) ?? [];
        const head = residents.find(r => r.household_type === "Head");

        // Household head count
        if (head) totalHouseholdHeads++;

        // Header row for each household
        sheetData.push([
            `Household #: ${hh.household_id}`,
            `Housing: ${toTitleCase(hh.housing_type || "")}`,
            `Ownership: ${toTitleCase(hh.ownership_status || "")}`,
            `Water: ${toTitleCase(hh.water_system_status || "")}`,
            "",
            ""
        ]);

        // Column headings
        sheetData.push([
            "Household Head",
            "Member Name",
            "Gender",
            "DOB",
            "Age",
            "Benefits",
            "Relationship"
        ]);

        if (head) {
            sheetData.push([
                toTitleCase(`${head.last_name}, ${head.first_name} ${head.middle_name ?? ""}`),
                "",
                head.gender || "",
                head.dob || "",
                computeAge(head.dob),
                head.benefits || "",
                "Household Head"
            ]);
        }

        let memberCount = 0;

        residents
            .filter(m => m !== head)
            .forEach(member => {
                memberCount++;
                totalMembers++;

                const isFamilyHead = member.family_type === "Head";
                const fullName = `${toTitleCase(member.last_name)}, ${toTitleCase(member.first_name)}` +
                    (isFamilyHead ? " (Family Head)" : "");

                sheetData.push([
                    "",
                    fullName,
                    member.gender || "",
                    member.dob || "",
                    computeAge(member.dob),
                    member.benefits || "",
                    toTitleCase(member.relationship_to_household_head ?? "")
                ]);
            });

        sheetData.push([
            "",
            `Total Members: ${memberCount}`,
            "",
            "",
            "",
            "",
            ""
        ]);

        sheetData.push([]); // spacing
    });

    // Convert sheet
    const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

    // Set column widths
    worksheet["!cols"] = [
        { wch: 28 },
        { wch: 28 },
        { wch: 10 },
        { wch: 12 },
        { wch: 6 },
        { wch: 16 },
        { wch: 18 }
    ];

    // Styling: bold headers + shaded background + borders
    Object.keys(worksheet).forEach(cellAddr => {
        const cell = worksheet[cellAddr];
        if (!cell || !cellAddr.startsWith("!")) {
            const row = parseInt(cellAddr.replace(/[^0-9]/g, ""));
            if (row && (sheetData[row - 1]?.[0]?.startsWith("Household #"))) {
                cell.s = { font: { bold: true } };
            }
            if (row === 2 || sheetData[row - 1]?.[0] === "Household Head") {
                cell.s = {
                    font: { bold: true, color: { rgb: "000000" } },
                    fill: { fgColor: { rgb: "DDDDDD" } },
                    border: {
                        top: { style: "thin" },
                        bottom: { style: "thin" },
                        left: { style: "thin" },
                        right: { style: "thin" }
                    }
                };
            }
            if (row > 2) {
                cell.s = {
                    border: {
                        top: { style: "thin" },
                        bottom: { style: "thin" },
                        left: { style: "thin" },
                        right: { style: "thin" }
                    }
                };
            }
        }
    });

    // Create summary sheet
    const summary = [
        ["Barangay Household Summary"],
        [],
        ["Total Households", households.length],
        ["Total Household Heads", totalHouseholdHeads],
        ["Total Members", totalMembers],
        ["Total Population", totalMembers + totalHouseholdHeads]
    ];
    const summarySheet = XLSX.utils.aoa_to_sheet(summary);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Households");
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");

    XLSX.writeFile(workbook, "households.xlsx");
}
