require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const Airtable = require('airtable');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const upload = multer({ storage: storage });

// Airtable Configuration
const base = new Airtable({ apiKey: process.env.AIRTABLE_API_KEY }).base(process.env.AIRTABLE_BASE_ID);
const table = base(process.env.AIRTABLE_TABLE_NAME);

// Gemini Configuration
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Routes
app.post('/capture', upload.single('file'), async (req, res) => {
    try {
        const { text } = req.body;
        const file = req.file;

        if (!text && !file) {
            return res.status(400).json({ error: 'No text or file provided' });
        }

        let summary = '';
        if (text) {
            const prompt = `Summarize the following text concisely:\n\n${text}`;
            const result = await model.generateContent(prompt);
            summary = result.response.text();
        }

        const fileUrl = file ? `${process.env.INTERNAL_SERVER_URL}/uploads/${file.filename}` : null;

        // Save to Airtable
        const record = await table.create({
            "Text": text || "",
            "Summary": summary,
            "File Link": fileUrl,
            "Timestamp": new Date().toISOString()
        });

        res.status(200).json({
            message: 'Capture successful',
            recordId: record.id,
            summary,
            fileUrl
        });
    } catch (error) {
        console.error('Error during capture:', error);
        res.status(500).json({ error: 'Failed to capture data' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on ${process.env.INTERNAL_SERVER_URL}`);
});
