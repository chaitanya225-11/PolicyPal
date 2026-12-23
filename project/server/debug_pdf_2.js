const pdfParse = require('pdf-parse');
console.log('Keys:', Object.keys(pdfParse));
try {
    const defaultExport = pdfParse.default;
    console.log('Default export type:', typeof defaultExport);
} catch (e) {
    console.log('No default export');
}
