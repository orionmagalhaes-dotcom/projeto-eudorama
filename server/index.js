const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const doramogo = require('./scrapers/doramogo');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/dramas', require('./routes/dramas'));

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
