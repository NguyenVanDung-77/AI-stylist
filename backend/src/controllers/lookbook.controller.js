const LookbookCollection = require('../models/LookbookCollection');
const Outfit = require('../models/Outfit');

const defaultCollections = [
    {
        name: 'Đi học',
        slug: 'di-hoc',
        description: 'Những outfit gọn, sáng, dễ mặc cho ngày học hoặc thuyết trình.',
        coverColor: '#38bdf8'
    },
    {
        name: 'Đi làm',
        slug: 'di-lam',
        description: 'Bộ đồ lịch sự, chỉn chu, phù hợp công sở và gặp khách hàng.',
        coverColor: '#6366f1'
    },
    {
        name: 'Đi chơi',
        slug: 'di-choi',
        description: 'Outfit thoải mái, có điểm nhấn và lên hình tốt.',
        coverColor: '#ec4899'
    },
    {
        name: 'Hẹn hò',
        slug: 'hen-ho',
        description: 'Look hài hòa, gọn gàng và tạo cảm giác dễ gần.',
        coverColor: '#f43f5e'
    },
    {
        name: 'Du lịch',
        slug: 'du-lich',
        description: 'Album các set dễ xếp vali, hợp thời tiết và lịch trình.',
        coverColor: '#14b8a6'
    }
];

const collectionOccasionRules = {
    'di-hoc': ['Hang ngay'],
    'di-lam': ['Cong so'],
    'di-choi': ['Di choi'],
    'hen-ho': ['Hen ho'],
    'du-lich': ['Di choi', 'Hang ngay', 'The thao']
};

function allowedOccasions(collection) {
    return collectionOccasionRules[collection.slug] || null;
}

function fitsCollection(outfit, collection) {
    const allowed = allowedOccasions(collection);
    if (!allowed) return true;
    return allowed.includes(outfit?.occasion);
}

function filterCollectionOutfits(collection) {
    const allowed = allowedOccasions(collection);
    if (!allowed) return collection;

    collection.outfitIds = (collection.outfitIds || []).filter(outfit => fitsCollection(outfit, collection));
    return collection;
}

function toSlug(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60) || `album-${Date.now()}`;
}

async function ensureDefaultCollections(userId) {
    const existingCount = await LookbookCollection.countDocuments({ userId });
    if (existingCount > 0) return;

    await LookbookCollection.insertMany(defaultCollections.map(item => ({
        ...item,
        userId
    })));
}

function populateCollections(query) {
    return query.populate({
        path: 'outfitIds',
        options: { sort: { createdAt: -1 } },
        populate: {
            path: 'items',
            model: 'WardrobeItem'
        }
    });
}

const listCollections = async (req, res) => {
    try {
        await ensureDefaultCollections(req.user._id);
        const collections = await populateCollections(
            LookbookCollection.find({ userId: req.user._id }).sort({ createdAt: 1 })
        );

        res.json({ collections: collections.map(filterCollectionOutfits) });
    } catch (error) {
        console.error('Lookbook list error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải lookbook.' });
    }
};

const createCollection = async (req, res) => {
    try {
        const name = String(req.body.name || '').trim();
        if (!name) {
            return res.status(400).json({ error: 'Hãy nhập tên bộ sưu tập.' });
        }

        const baseSlug = toSlug(name);
        let slug = baseSlug;
        let suffix = 2;
        while (await LookbookCollection.exists({ userId: req.user._id, slug })) {
            slug = `${baseSlug}-${suffix}`;
            suffix += 1;
        }

        const collection = await LookbookCollection.create({
            userId: req.user._id,
            name,
            slug,
            description: req.body.description || '',
            coverColor: req.body.coverColor || '#ec4899'
        });

        res.status(201).json({ message: 'Đã tạo bộ sưu tập.', collection });
    } catch (error) {
        console.error('Lookbook create error:', error);
        res.status(500).json({ error: 'Lỗi server khi tạo bộ sưu tập.' });
    }
};

const updateCollection = async (req, res) => {
    try {
        const collection = await LookbookCollection.findOne({ _id: req.params.id, userId: req.user._id });
        if (!collection) {
            return res.status(404).json({ error: 'Không tìm thấy bộ sưu tập.' });
        }

        ['name', 'description', 'coverColor'].forEach(field => {
            if (req.body[field] !== undefined) collection[field] = req.body[field];
        });

        await collection.save();
        res.json({ message: 'Đã cập nhật bộ sưu tập.', collection });
    } catch (error) {
        console.error('Lookbook update error:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật bộ sưu tập.' });
    }
};

const addOutfit = async (req, res) => {
    try {
        const { outfitId } = req.body;
        const [collection, outfit] = await Promise.all([
            LookbookCollection.findOne({ _id: req.params.id, userId: req.user._id }),
            Outfit.findOne({ _id: outfitId, userId: req.user._id })
        ]);

        if (!collection) {
            return res.status(404).json({ error: 'Không tìm thấy bộ sưu tập.' });
        }
        if (!outfit) {
            return res.status(404).json({ error: 'Không tìm thấy outfit đã lưu.' });
        }
        if (!fitsCollection(outfit, collection)) {
            return res.status(400).json({ error: 'Outfit này không phù hợp với ngữ cảnh của album đã chọn.' });
        }

        const alreadyAdded = collection.outfitIds.some(id => id.toString() === outfit._id.toString());
        if (!alreadyAdded) {
            collection.outfitIds.unshift(outfit._id);
            await collection.save();
        }

        const populated = await populateCollections(
            LookbookCollection.findOne({ _id: collection._id, userId: req.user._id })
        );

        res.json({ message: alreadyAdded ? 'Outfit đã có trong bộ sưu tập.' : 'Đã thêm outfit vào bộ sưu tập.', collection: populated });
    } catch (error) {
        console.error('Lookbook add outfit error:', error);
        res.status(500).json({ error: 'Lỗi server khi thêm outfit.' });
    }
};

const removeOutfit = async (req, res) => {
    try {
        const collection = await LookbookCollection.findOne({ _id: req.params.id, userId: req.user._id });
        if (!collection) {
            return res.status(404).json({ error: 'Không tìm thấy bộ sưu tập.' });
        }

        collection.outfitIds = collection.outfitIds.filter(id => id.toString() !== req.params.outfitId);
        await collection.save();
        res.json({ message: 'Đã bỏ outfit khỏi bộ sưu tập.' });
    } catch (error) {
        console.error('Lookbook remove outfit error:', error);
        res.status(500).json({ error: 'Lỗi server khi bỏ outfit.' });
    }
};

const deleteCollection = async (req, res) => {
    try {
        const collection = await LookbookCollection.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!collection) {
            return res.status(404).json({ error: 'Không tìm thấy bộ sưu tập.' });
        }

        res.json({ message: 'Đã xoá bộ sưu tập.' });
    } catch (error) {
        console.error('Lookbook delete error:', error);
        res.status(500).json({ error: 'Lỗi server khi xoá bộ sưu tập.' });
    }
};

module.exports = {
    listCollections,
    createCollection,
    updateCollection,
    addOutfit,
    removeOutfit,
    deleteCollection
};
