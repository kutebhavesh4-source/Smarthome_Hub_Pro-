const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

const DATA_FILE = './database.json';

// Initialize "database" if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
    const initialData = { users: [], devices: {} };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData));
}

// --- Helper: Read/Write Data ---
const getData = () => JSON.parse(fs.readFileSync(DATA_FILE));
const saveData = (data) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

// --- API Endpoints ---

// 1. Get All Home Data
app.get('/api/home', (req, res) => {
    res.json(getData());
});

// 2. Update Device State (On/Off/Brightness)
app.post('/api/device/update', (req, res) => {
    const { deviceId, state } = req.body;
    const data = getData();
    data.devices[deviceId] = state;
    saveData(data);
    res.json({ success: true, message: `Device ${deviceId} updated` });
});

// 3. Simple Auth: Register
app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    const data = getData();
    if (data.users.find(u => u.username === username)) {
        return res.status(400).json({ message: "User already exists" });
    }
    data.users.push({ username, password });
    saveData(data);
    res.json({ success: true });
});

// 4. Simple Auth: Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const data = getData();
    const user = data.users.find(u => u.username === username && u.password === password);
    if (user) {
        res.json({ success: true, username: user.username });
    } else {
        res.status(401).json({ message: "Invalid credentials" });
    }
});

app.listen(PORT, () => {
    console.log(`SmartHub Backend running at http://localhost:${PORT}`);
});