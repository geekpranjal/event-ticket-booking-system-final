
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGO_URI;

        if (!mongoURI) {
            throw new Error(
                "MONGO_URI is missing from the backend .env file"
            );
        }

        const conn = await mongoose.connect(mongoURI);

        console.info(JSON.stringify({
            event: "mongodb.connected",
            host: conn.connection.host
        }));
        return conn;
    } catch (error) {
        console.error(JSON.stringify({
            event: "mongodb.connection_failed",
            errorName: error.name || "Error",
            errorCode: error.code || null
        }));
        throw error;
    }
};

module.exports = connectDB;
