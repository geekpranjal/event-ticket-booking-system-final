
// Load environment variables
require("dotenv").config();

const connectDB = require("./config/db");
const app = require("./app");

// Define port
const PORT = process.env.PORT || 5000;

// Start accepting HTTP requests immediately. Auth requests wait on this one
// startup connection promise while Render and MongoDB finish warming up.
app.locals.dbReady = connectDB();

const server = app.listen(PORT, () => {
    console.info(JSON.stringify({ event: "server.listening", port: PORT }));
});

app.locals.dbReady.catch((error) => {
    console.error(JSON.stringify({
        event: "server.startup.database_failed",
        errorName: error.name || "Error",
        errorCode: error.code || null
    }));

    server.close(() => process.exit(1));
});
