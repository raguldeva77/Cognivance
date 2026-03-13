require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Connect Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/worklogs', require('./routes/worklogs'));
app.use('/api/insights', require('./routes/insights'));
app.use('/api/ai', require('./routes/ai'));

app.get('/', (req, res) => {
    res.send('Cognivance API Running');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
