require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');

const uploadRoutes = require('./src/routes/upload.routes');
const recommendationRoutes = require('./src/routes/recommendation.routes');
const authRoutes = require('./src/routes/auth.routes');
const connectDB = require('./src/config/db');
const { requireAuth, requireAdmin } = require('./src/middlewares/authMiddleware');

// Connect to MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Create HTTP Server
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

// Mở cổng truy cập file tĩnh cho thư mục uploads
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', requireAuth, uploadRoutes);
app.use('/api/recommendation', requireAuth, recommendationRoutes);
app.use('/api/wardrobe', requireAuth, require('./src/routes/wardrobe.routes'));
app.use('/api/color', requireAuth, require('./src/routes/color.routes'));
app.use('/api/cleanup', requireAuth, require('./src/routes/cleanup.routes'));
app.use('/api/profile', requireAuth, require('./src/routes/profile.routes'));
app.use('/api/wear-logs', requireAuth, require('./src/routes/wearlog.routes'));
app.use('/api/wishlist', requireAuth, require('./src/routes/wishlist.routes'));
app.use('/api/lookbook', requireAuth, require('./src/routes/lookbook.routes'));
app.use('/api/insights', requireAuth, require('./src/routes/insight.routes'));
app.use('/api/weather', requireAuth, require('./src/routes/weather.routes'));
app.use('/api/try-on', requireAuth, require('./src/routes/tryon.routes'));
app.use('/api/packing', requireAuth, require('./src/routes/packing.routes'));
app.use('/api/admin', requireAuth, requireAdmin, require('./src/routes/admin.routes'));

app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'backend (monolithic)' });
});

server.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
});
