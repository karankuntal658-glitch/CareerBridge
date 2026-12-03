const express = require("express");
const path = require("path");

const initializeDatabase = require("./backend/seed");

const authRoutes = require("./backend/routes/auth");
const studentRoutes = require("./backend/routes/student");
const recruiterRoutes = require("./backend/routes/recruiter");
const adminRoutes = require("./backend/routes/admin");
const publicRoutes = require("./backend/routes/public");

const app = express();
const PORT = 3000;

app.use(express.json());

app.use(express.static(path.join(__dirname, "frontend")));

app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/recruiter", recruiterRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/public", publicRoutes);

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "frontend", "index.html"));
});

app.use((req, res) => {
    res.status(404).json({
        message: "Page or API not found"
    });
});

initializeDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`CareerBridge running at http://localhost:${PORT}`);
        });
    })
    .catch(error => {
        console.error("Database initialization failed:", error);
    });