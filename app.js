const http = require("http");
const config = require("./config");

const server = http.createServer((req, res) => {

    res.on("finish", () => {

        const agent = req.headers["user-agent"] || "unknown";
        let ip = req.socket.remoteAddress || "unknown";

        if (ip === "::1") {
            ip = "127.0.0.1";
        }

        const log = `[INFO] ${req.method} ${req.url} | Status: ${res.statusCode} | Agent: ${agent} | IP: ${ip}`;

        if (config.NODE_ENV === "development") {
            console.log(log);
        }

        if (config.NODE_ENV === "production" && res.statusCode >= 400) {
            console.error(log);
        }

    });

    if (req.method === "GET" && req.url === "/health") {

        const data = {
            pid: process.pid,
            nodeVersion: process.version,
            platform: process.platform,
            uptime: process.uptime(),
            memoryUsage: process.memoryUsage()
        };

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(data));
        return;
    }

    res.writeHead(404);
    res.end("Not Found");

});


function gracefulShutdown(signal) {

    console.log(`Received ${signal}. Starting graceful shutdown...`);

    const timeout = setTimeout(() => {
        console.error("Shutdown timeout. Force exit.");
        process.exit(1);
    }, 10000);

    server.close((err) => {

        clearTimeout(timeout);

        if (err) {
            console.error("Error closing server:", err);
            process.exit(1);
        }

        console.log("Server closed successfully");
        process.exit(0);

    });

}


process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));


process.on("uncaughtException", (err) => {
    console.error("Uncaught Exception:", err);
    gracefulShutdown("uncaughtException");
});

process.on("unhandledRejection", (err) => {
    console.error("Unhandled Rejection:", err);
    gracefulShutdown("unhandledRejection");
});


server.listen(config.PORT, config.HOSTNAME, () => {
    console.log(`Server running at http://${config.HOSTNAME}:${config.PORT}`);
});