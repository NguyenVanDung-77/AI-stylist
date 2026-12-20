const WearLog = require('../models/WearLog');
const WardrobeItem = require('../models/WardrobeItem');
const Outfit = require('../models/Outfit');

const DAY_MS = 24 * 60 * 60 * 1000;

function userIdOf(req) {
    return String(req.user._id);
}

function daysSince(date) {
    if (!date) return null;
    const time = new Date(date).getTime();
    if (!Number.isFinite(time)) return null;
    return Math.max(0, Math.floor((Date.now() - time) / DAY_MS));
}

const listWearLogs = async (req, res) => {
    try {
        const userId = userIdOf(req);
        const limit = Math.min(100, Math.max(10, Number(req.query.limit) || 50));
        const query = { userId };

        if (req.query.from || req.query.to) {
            query.wornDate = {};
            if (req.query.from) query.wornDate.$gte = new Date(req.query.from);
            if (req.query.to) query.wornDate.$lte = new Date(req.query.to);
        }

        const logs = await WearLog.find(query)
            .populate('itemIds')
            .sort({ wornDate: -1, createdAt: -1 })
            .limit(limit);

        res.json({ logs });
    } catch (error) {
        console.error('Wear logs load error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải lịch sử mặc đồ' });
    }
};

const getWearLogStats = async (req, res) => {
    try {
        const userId = userIdOf(req);
        const thirtyDaysAgo = new Date(Date.now() - 30 * DAY_MS);

        const [totalLogs, topItems, topOccasions, wardrobeItems, recentLogs] = await Promise.all([
            WearLog.countDocuments({ userId }),
            WearLog.aggregate([
                { $match: { userId } },
                { $unwind: '$itemIds' },
                { $group: { _id: '$itemIds', count: { $sum: 1 }, lastWorn: { $max: '$wornDate' } } },
                { $sort: { count: -1, lastWorn: -1 } },
                { $limit: 8 }
            ]),
            WearLog.aggregate([
                { $match: { userId } },
                { $group: { _id: '$occasion', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 6 }
            ]),
            WardrobeItem.find({ userId }).sort({ createdAt: -1 }),
            WearLog.find({ userId }).populate('itemIds').sort({ wornDate: -1, createdAt: -1 }).limit(6)
        ]);

        const topIds = topItems.map(item => item._id);
        const topItemDocs = await WardrobeItem.find({ _id: { $in: topIds }, userId });
        const topItemDetails = topItems
            .map(entry => {
                const item = topItemDocs.find(doc => String(doc._id) === String(entry._id));
                return item ? { item, count: entry.count, lastWorn: entry.lastWorn, daysSinceWorn: daysSince(entry.lastWorn) } : null;
            })
            .filter(Boolean);

        const wornIds = new Set();
        topItems.forEach(entry => wornIds.add(String(entry._id)));
        wardrobeItems.forEach(item => {
            if (item.last_worn_date) wornIds.add(String(item._id));
        });

        const neverWorn = wardrobeItems
            .filter(item => !item.last_worn_date && !wornIds.has(String(item._id)))
            .slice(0, 12);

        const staleItems = wardrobeItems
            .filter(item => !item.last_worn_date || new Date(item.last_worn_date) < thirtyDaysAgo)
            .map(item => ({ item, daysSinceWorn: daysSince(item.last_worn_date) }))
            .sort((a, b) => (b.daysSinceWorn ?? 9999) - (a.daysSinceWorn ?? 9999))
            .slice(0, 12);

        res.json({
            totalLogs,
            itemCount: wardrobeItems.length,
            topItems: topItemDetails,
            topOccasions: topOccasions.map(item => ({ name: item._id || 'Không rõ', count: item.count })),
            neverWorn,
            staleItems,
            recentLogs
        });
    } catch (error) {
        console.error('Wear stats error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải thống kê mặc đồ' });
    }
};

const createWearLog = async (req, res) => {
    try {
        const userId = userIdOf(req);
        const { outfitId, itemIds = [], wornDate, occasion = 'Hang ngay', rating, notes } = req.body;
        let finalItemIds = Array.isArray(itemIds) ? itemIds : [];

        if (outfitId) {
            const outfit = await Outfit.findOne({ _id: outfitId, userId });
            if (!outfit) return res.status(404).json({ error: 'Không tìm thấy outfit' });
            finalItemIds = outfit.items;
        }

        const items = await WardrobeItem.find({ _id: { $in: finalItemIds }, userId });
        if (items.length === 0) {
            return res.status(400).json({ error: 'Cần chọn ít nhất một món đồ để ghi lịch sử mặc' });
        }

        const date = wornDate ? new Date(wornDate) : new Date();
        const log = await WearLog.create({
            userId,
            outfitId,
            itemIds: items.map(item => item._id),
            wornDate: date,
            occasion,
            rating: rating ? Number(rating) : undefined,
            notes: String(notes || '').slice(0, 1000)
        });

        await WardrobeItem.updateMany(
            { _id: { $in: items.map(item => item._id) }, userId },
            { $set: { last_worn_date: date } }
        );

        const populated = await WearLog.findById(log._id).populate('itemIds');
        res.status(201).json({ message: 'Đã ghi lịch sử mặc đồ', log: populated });
    } catch (error) {
        console.error('Create wear log error:', error);
        res.status(500).json({ error: 'Lỗi server khi ghi lịch sử mặc đồ' });
    }
};

const deleteWearLog = async (req, res) => {
    try {
        const userId = userIdOf(req);
        const log = await WearLog.findOneAndDelete({ _id: req.params.id, userId });
        if (!log) return res.status(404).json({ error: 'Không tìm thấy lịch sử mặc đồ' });
        res.json({ message: 'Đã xoá lịch sử mặc đồ' });
    } catch (error) {
        console.error('Delete wear log error:', error);
        res.status(500).json({ error: 'Lỗi server khi xoá lịch sử mặc đồ' });
    }
};

module.exports = {
    listWearLogs,
    getWearLogStats,
    createWearLog,
    deleteWearLog
};
