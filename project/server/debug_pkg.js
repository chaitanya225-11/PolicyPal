try {
    const pkg = require('@google/genai');
    console.log("Exports:", Object.keys(pkg));
    if (pkg.GoogleGenerativeAI) {
        console.log("GoogleGenerativeAI is exported.");
    } else {
        console.log("GoogleGenerativeAI is NOT exported.");
    }
} catch (e) {
    console.error("Error requiring package:", e.message);
}
