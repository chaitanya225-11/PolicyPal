const pdfParse = require('pdf-parse');
console.log('Type of pdfParse:', typeof pdfParse);
console.log('pdfParse:', pdfParse);

if (typeof pdfParse !== 'function') {
    if (pdfParse.default) {
        console.log('pdfParse.default type:', typeof pdfParse.default);
    }
}
