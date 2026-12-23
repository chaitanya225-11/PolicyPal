/**
 * Splits text into chunks of a specified size with overlap.
 * @param {string} text - The text to chunk.
 * @param {number} chunkSize - The maximum size of each chunk.
 * @param {number} overlap - The number of characters to overlap between chunks.
 * @returns {string[]} - Array of text chunks.
 */
const chunkText = (text, chunkSize = 1000, overlap = 200) => {
    if (!text) return [];
    if (text.length <= chunkSize) return [text];

    const chunks = [];
    let startIndex = 0;

    while (startIndex < text.length) {
        let endIndex = startIndex + chunkSize;
        let chunk = text.slice(startIndex, endIndex);

        
        if (endIndex < text.length) {
            const lastNewLine = chunk.lastIndexOf('\n');
            const lastSpace = chunk.lastIndexOf(' ');

            if (lastNewLine > chunkSize * 0.8) {
                endIndex = startIndex + lastNewLine + 1;
                chunk = text.slice(startIndex, endIndex);
            } else if (lastSpace > chunkSize * 0.8) {
                endIndex = startIndex + lastSpace + 1;
                chunk = text.slice(startIndex, endIndex);
            }
        }

        chunks.push(chunk);
        startIndex += chunk.length - overlap;
    }

    return chunks;
};

module.exports = { chunkText };
