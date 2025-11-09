const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 5000;

app.use(cors());

// Endpoint to get list of generated assessment trip files
app.get('/api/trips-list', (req, res) => {
    const folderPath = fs.readdirSync(__dirname).find(f => f.startsWith('assessment-'));
    if (!folderPath) return res.json([]);

    const fullPath = path.join(__dirname, folderPath);
    const files = fs.readdirSync(fullPath).filter(file => file.endsWith('.json'));

    res.json(files);
});

// Endpoint to get data from a specific trip JSON file
app.get('/api/trips/:filename', (req, res) => {
    const folderPath = fs.readdirSync(__dirname).find(f => f.startsWith('assessment-'));
    if (!folderPath) return res.status(404).send('Assessment data not found');

    const filePath = path.join(__dirname, folderPath, req.params.filename);

    if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath);
        res.json(JSON.parse(data));
    } else {
        res.status(404).send('File not found');
    }
});

app.listen(PORT, () => {
    console.log(`Backend server running at http://localhost:${PORT}`);
});
