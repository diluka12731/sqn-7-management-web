import * as XLSX from 'xlsx';
import * as fs from 'fs';

/**
 * Convert Excel file to JSON format for personnel import
 * 
 * Expected Excel columns:
 * - Service No / svcNo / Service Number
 * - Rank
 * - Name / Full Name
 * - Field / Department / Category (optional)
 * - Competency Level / comLevel (optional)
 */

interface PersonnelRow {
  svcNo: string;
  rank: string;
  name: string;
  field?: string;
  comLevel?: string;
}

function convertExcelToJSON(excelFilePath: string, outputJsonPath: string) {
  try {
    // Read the Excel file
    const workbook = XLSX.readFile(excelFilePath);

    // Combine data from all sheets, using sheet name as category
    const personnelData: { [category: string]: PersonnelRow[] } = {};
    
    for (const sheetName of workbook.SheetNames) {
      const worksheet = workbook.Sheets[sheetName];
      const sheetData: any[] = XLSX.utils.sheet_to_json(worksheet);
      
      // Process each row in this sheet
      for (const row of sheetData) {
        // Try to find columns (case-insensitive)
        const svcNo = row['Service No'] || row['svcNo'] || row['Service Number'] || row['SVC NO'] || row['Svc No'];
        const rank = row['Rank'] || row['RANK'];
        const name = row['Name'] || row['NAME'] || row['Full Name'] || row['FULL NAME'];
        const comLevel = row['Competency Level'] || row['comLevel'] || row['COM LEVEL'] || row['Competency'] || row['Com Level'] || '';

        if (!svcNo || !rank || !name) {
          continue;
        }

        const person: PersonnelRow = {
          svcNo: String(svcNo).trim(),
          rank: String(rank).trim(),
          name: String(name).trim(),
          field: sheetName, // Use sheet name as the field/category
        };

        if (comLevel) {
          person.comLevel = String(comLevel).trim();
        }

        // Group by sheet name (category)
        if (!personnelData[sheetName]) {
          personnelData[sheetName] = [];
        }

        personnelData[sheetName].push(person);
      }
    }

    const totalRows = Object.values(personnelData).reduce((sum, arr) => sum + arr.length, 0);

    // Write to JSON file
    fs.writeFileSync(outputJsonPath, JSON.stringify(personnelData, null, 2));
    for (const [category, personnel] of Object.entries(personnelData)) {
    }

  } catch (error) {
    console.error("❌ Error converting Excel file:", error);
    process.exit(1);
  }
}

// Usage: npx tsx scripts/convert-excel-to-json.ts <excel-file> [output-json-file]
const excelFile = process.argv[2];
const outputFile = process.argv[3] || 'personnel-backup.json';

if (!excelFile) {
  console.error("❌ Please provide an Excel file path");
  process.exit(1);
}

if (!fs.existsSync(excelFile)) {
  console.error(`❌ File not found: ${excelFile}`);
  process.exit(1);
}

convertExcelToJSON(excelFile, outputFile);
