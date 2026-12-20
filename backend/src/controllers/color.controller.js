const WardrobeItem = require('../models/WardrobeItem');
const { calculateColorHarmonyScore } = require('../services/colorTheory');

function getMainColor(item) {
    return item?.hex_colors?.[0] || '#111827';
}

function getHarmonyLabel(score) {
    if (score >= 92) return 'Rat hop';
    if (score >= 78) return 'Dep va an toan';
    if (score >= 60) return 'Co the phoi';
    return 'Can can bang lai';
}

function buildTips(score, first, second) {
    const tips = [];

    if (score >= 92) {
        tips.push('Cap mau nay da du manh, nen giu phu kien gon va it chi tiet.');
        tips.push('Dung mot mon trung tinh nho de outfit trong cao cap hon.');
    } else if (score >= 78) {
        tips.push('Hai mon nay de mac, co the them giay hoac tui mau trung tinh.');
        tips.push('Neu can noi bat hon, chon phu kien cung tong voi mot trong hai mon.');
    } else if (score >= 60) {
        tips.push('Nen them mot lop ao khoac hoac giay mau den, trang, xam de noi hai mau lai.');
        tips.push('Giu form do don gian de mau sac khong bi roi.');
    } else {
        tips.push('Nen doi mot mon sang mau trung tinh hoac cung color family.');
        tips.push('Neu van muon mac cap nay, hay de mot mon lam diem nhan va giam phu kien.');
    }

    if (first.color_family === 'Trung tinh' || second.color_family === 'Trung tinh') {
        tips.push('Co mau trung tinh nen outfit kha de can bang trong thuc te.');
    }

    return tips;
}

const scoreHarmony = async (req, res) => {
    try {
        const { firstItemId, secondItemId } = req.body;

        if (!firstItemId || !secondItemId || firstItemId === secondItemId) {
            return res.status(400).json({ error: 'Hay chon hai mon do khac nhau' });
        }

        const items = await WardrobeItem.find({
            _id: { $in: [firstItemId, secondItemId] },
            userId: req.user._id
        });

        if (items.length !== 2) {
            return res.status(404).json({ error: 'Khong tim thay du hai mon do trong tu do cua ban' });
        }

        const first = items.find(item => String(item._id) === firstItemId);
        const second = items.find(item => String(item._id) === secondItemId);
        const firstColor = getMainColor(first);
        const secondColor = getMainColor(second);
        const score = calculateColorHarmonyScore(firstColor, secondColor);

        res.json({
            score,
            label: getHarmonyLabel(score),
            colors: [firstColor, secondColor],
            explanation: `${first.category} ${first.color_family} voi ${second.category} ${second.color_family} dat ${score}/100 ve do hai hoa mau.`,
            tips: buildTips(score, first, second),
            items: [first, second]
        });
    } catch (error) {
        console.error('Color harmony error:', error);
        res.status(500).json({ error: 'Loi server khi cham diem mau' });
    }
};

module.exports = {
    scoreHarmony
};
