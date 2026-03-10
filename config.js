require('dotenv').config();

const PORT = Number(process.env.PORT);
const HOSTNAME = process.env.HOSTNAME;
const NODE_ENV = process.env.NODE_ENV;

console.log("Loaded PORT:", PORT);
console.log("Loaded HOSTNAME:", HOSTNAME);
console.log("Loaded NODE_ENV:", NODE_ENV);

if (!PORT || isNaN(PORT)) {
    console.error("PORT is missing or invalid");
    process.exit(1);
}

if (!HOSTNAME) {
    console.error("HOSTNAME is required");
    process.exit(1);
}

if (NODE_ENV !== "development" && NODE_ENV !== "production") {
    console.error("NODE_ENV must be development or production");
    process.exit(1);
}

module.exports = { PORT, HOSTNAME, NODE_ENV };