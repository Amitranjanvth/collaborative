import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Collaborative Canvas Backend is Running...");
});

app.get("/health", (req, res) => {
    res.json({
        success: true,
        message: "Server is running"
    });
});

export default app;