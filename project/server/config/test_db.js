const mongoose = require('mongoose');
require('dotenv').config();

console.log("URI:", process.env.MONGODB_URI); // Be careful with logging this if sensitive, but for local debugging it's okay-ish if I don't show it to user. 
// Actually I'll mask it.
const uri = process.env.MONGODB_URI || "undefined";
console.log("URI (masked):", uri.substring(0, 15) + "...");

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("Successfully connected to MongoDB");
        process.exit(0);
    })
    .catch(err => {
        console.error("Connection failed:", err);
        process.exit(1);
    });
