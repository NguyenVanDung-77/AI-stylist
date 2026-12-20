const { fetchCurrentWeather } = require('../services/weatherClient');

const getCurrentWeather = async (req, res) => {
    try {
        const { city = 'Quy Nhon,VN', label = 'Quy Nhơn, Bình Định', lat, lon } = req.query;
        const weather = await fetchCurrentWeather({
            city,
            label,
            lat,
            lon
        });

        if (!weather) {
            return res.status(503).json({ error: 'Chưa lấy được thời tiết. Hãy kiểm tra API key OpenWeather hoặc thử lại sau.' });
        }

        res.json({ weather });
    } catch (error) {
        console.error('Weather route error:', error);
        res.status(500).json({ error: 'Lỗi server khi lấy thời tiết' });
    }
};

module.exports = {
    getCurrentWeather
};
