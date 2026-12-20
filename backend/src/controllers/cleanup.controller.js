const path = require('path');
const fs = require('fs');
const WardrobeItem = require('../models/WardrobeItem');
const User = require('../models/User');
const StyleProfile = require('../models/StyleProfile');
const { withGroqRotation } = require('../services/groqClient');
const { createImageHash, hammingDistance, similarityPercent, isValidImageHash } = require('../services/imageHash.service');

function daysSince(date) {
    if (!date) return null;
    return Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));
}

function normalizeText(value = '') {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim();
}

function groupBy(items, keyFn) {
    return items.reduce((acc, item) => {
        const key = keyFn(item);
        acc[key] = acc[key] || [];
        acc[key].push(item);
        return acc;
    }, {});
}

function hasAny(items, categories) {
    return items.some(item => categories.includes(item.category));
}

function labelCategory(value) {
    const labels = {
        Tops: 'Áo',
        Ao: 'Áo',
        Bottoms: 'Quần',
        Quan: 'Quần',
        Dresses: 'Váy',
        Vay: 'Váy',
        Skirt: 'Váy',
        Dam: 'Đầm',
        Shoes: 'Giày',
        Giay: 'Giày',
        Outerwear: 'Áo khoác',
        Accessories: 'Phụ kiện'
    };
    return labels[value] || value || 'Món đồ';
}

function labelColor(value) {
    const labels = {
        'Trung tinh': 'Trung tính',
        'Sang mau': 'Sáng màu',
        'Toi mau': 'Tối màu',
        'Noi bat': 'Nổi bật',
        Pastel: 'Pastel'
    };
    return labels[value] || value || 'chưa rõ màu';
}

function labelStyle(value) {
    const labels = {
        Casual: 'Thường ngày',
        Minimalist: 'Tối giản',
        Streetwear: 'Đường phố',
        Formal: 'Lịch sự',
        Sporty: 'Thể thao',
        Vintage: 'Vintage',
        Basic: 'Basic'
    };
    return labels[value] || value || 'chưa rõ style';
}

function labelSeason(value) {
    const labels = {
        Ha: 'mùa nóng',
        Thu: 'mưa/thu',
        Dong: 'mùa lạnh',
        'Bon mua': 'bốn mùa'
    };
    return labels[value] || value || 'chưa rõ mùa';
}

function labelLength(value) {
    const labels = {
        Ngan: 'ngắn',
        Vua: 'vừa',
        Dai: 'dài'
    };
    return labels[value] || value || 'không rõ độ dài';
}

function labelPattern(value) {
    const labels = {
        Tron: '',
        Caro: 'caro',
        Ke: 'kẻ',
        Hoa: 'hoa',
        Graphic: 'graphic',
        Logo: 'logo',
        Denim: 'denim'
    };
    return labels[value] !== undefined ? labels[value] : normalizeText(value) || '';
}

function labelMaterial(value) {
    const raw = normalizeText(value);
    if (!raw || raw === 'chua ro' || raw === 'unknown') return '';
    if (raw.includes('jean') || raw.includes('denim')) return 'jean';
    if (raw.includes('cotton')) return 'cotton';
    if (raw.includes('linen') || raw.includes('lanh')) return 'linen';
    if (raw.includes('polyester')) return 'polyester';
    if (raw.includes('ni') || raw.includes('fleece')) return 'nỉ';
    return String(value || '').trim();
}

function displayItemName(item) {
    const category = labelCategory(item.category);
    const pattern = labelPattern(item.pattern);
    const material = labelMaterial(item.material);
    const color = labelColor(item.color_family).toLowerCase();
    const style = labelStyle(item.style).toLowerCase();
    const length = labelLength(item.length);
    const parts = [category];

    if (material && !normalizeText(category).includes(normalizeText(material))) parts.push(material);
    if (pattern) parts.push(pattern);
    if (color && !color.includes('chưa rõ')) parts.push(color);
    if (style && !style.includes('chưa rõ')) parts.push(style);
    if (length && !length.includes('không rõ')) parts.push(`dáng ${length}`);

    return parts.join(' ').replace(/\s+/g, ' ').trim() || 'Món đồ';
}

function itemText(item) {
    return normalizeText([
        item.originalName,
        item.category,
        item.style,
        item.occasion,
        item.color_family,
        item.pattern,
        item.season,
        item.material,
        item.fit,
        item.length,
        ...(item.detected_tags || [])
    ].filter(Boolean).join(' '));
}

function itemHasAny(item, keywords) {
    const text = itemText(item);
    return keywords.some(keyword => text.includes(normalizeText(keyword)));
}

function categoryKey(item) {
    if (['Tops', 'Ao'].includes(item.category)) return 'top';
    if (['Bottoms', 'Quan'].includes(item.category)) return 'bottom';
    if (['Dresses', 'Vay', 'Skirt', 'Dam'].includes(item.category)) return 'dress';
    if (['Shoes', 'Giay'].includes(item.category)) return 'shoes';
    if (['Outerwear', 'Khoac'].includes(item.category)) return 'outerwear';
    return normalizeText(item.category || 'other') || 'other';
}

function lengthRole(item) {
    if (item.length === 'Ngan' || itemHasAny(item, ['short', 'quần đùi', 'ngắn'])) return 'short';
    if (item.length === 'Dai' || itemHasAny(item, ['long', 'dài', 'jean', 'chinos', 'trouser'])) return 'long';
    return 'regular';
}

function seasonRole(item) {
    if (item.season === 'Ha' || item.warmth_level <= 1 || itemHasAny(item, ['linen', 'lanh', 'mesh', 'thoáng', 'mát'])) return 'hot';
    if (item.season === 'Dong' || item.warmth_level >= 4 || itemHasAny(item, ['nỉ', 'len', 'wool', 'fleece', 'ấm'])) return 'cold';
    if (item.season === 'Thu') return 'rain-cool';
    return 'all';
}

function fitRole(item) {
    return normalizeText(item.fit || 'regular') || 'regular';
}

function styleKey(item) {
    return normalizeText(item.style || 'unknown') || 'unknown';
}

function colorKey(item) {
    return normalizeText(item.color_family || 'unknown') || 'unknown';
}

function occasionKey(item) {
    return normalizeText(item.occasion || 'unknown') || 'unknown';
}

function duplicateKey(item) {
    return [
        categoryKey(item),
        colorKey(item),
        styleKey(item),
        lengthRole(item),
        seasonRole(item),
        fitRole(item)
    ].join('|');
}

function daysLabel(item) {
    const wornDays = daysSince(item.last_worn_date);
    if (wornDays !== null) return wornDays === 0 ? 'mặc gần đây' : `${wornDays} ngày chưa mặc`;
    const createdDays = daysSince(item.createdAt);
    if (createdDays !== null) return `chưa có lịch mặc, thêm ${createdDays} ngày`;
    return 'chưa có dữ liệu mặc';
}

function itemNote(item, reason = '') {
    const parts = [];
    if (item.isFavorite) parts.push('Món yêu thích, ưu tiên giữ nếu vẫn dùng tốt');
    if (reason) parts.push(reason);
    parts.push(daysLabel(item));
    parts.push(`${labelStyle(item.style)} · ${labelColor(item.color_family)} · ${labelSeason(item.season)} · ${labelLength(item.length)}`);
    return parts.join('. ');
}

function sortReviewFirst(items) {
    return [...items].sort((a, b) => {
        const favoriteDiff = Number(a.isFavorite) - Number(b.isFavorite);
        if (favoriteDiff) return favoriteDiff;
        const aWorn = daysSince(a.last_worn_date) ?? daysSince(a.createdAt) ?? 0;
        const bWorn = daysSince(b.last_worn_date) ?? daysSince(b.createdAt) ?? 0;
        return bWorn - aWorn;
    });
}

function publicItem(item, cleanupNote = '') {
    return {
        _id: String(item._id),
        image_url: item.image_url,
        displayName: displayItemName(item),
        originalName: item.originalName,
        category: item.category,
        style: item.style,
        occasion: item.occasion,
        color_family: item.color_family,
        pattern: item.pattern,
        season: item.season,
        material: item.material,
        fit: item.fit,
        length: item.length,
        warmth_level: item.warmth_level,
        isFavorite: item.isFavorite,
        last_worn_date: item.last_worn_date,
        detected_tags: item.detected_tags || [],
        createdAt: item.createdAt,
        cleanupNote
    };
}

function publicItems(items, noteFn) {
    return items.slice(0, 8).map(item => publicItem(item, noteFn ? noteFn(item) : itemNote(item)));
}

function makeCard({ type, priority, title, reason, action, items = [], comparisonItems = [], insights = [], visualEvidence = null }) {
    return {
        type,
        priority,
        title,
        reason,
        action,
        insights: insights.filter(Boolean).slice(0, 4),
        items,
        comparisonItems,
        visualEvidence
    };
}

function scoreFromCards(cards) {
    const issueWeight = cards.reduce((sum, card) => {
        if (card.priority === 'high') return sum + 22;
        if (card.priority === 'medium') return sum + 14;
        return sum + 8;
    }, 0);
    return Math.max(0, Math.min(100, 100 - issueWeight));
}

function buildMetadataCard(items) {
    const incomplete = items.filter(item =>
        !item.hex_colors?.length ||
        !item.category ||
        !item.style ||
        !item.occasion ||
        !item.color_family
    );

    if (!incomplete.length) return null;
    return makeCard({
            type: 'metadata',
            priority: 'high',
            title: 'Bổ sung metadata cho món đồ',
            reason: 'Một số món đang thiếu category, style, occasion, color_family hoặc màu hex. Khi thiếu dữ liệu này, hệ thống dễ gợi ý outfit sai dịp, sai màu hoặc đánh nhầm là đồ trùng.',
            action: 'Ưu tiên chỉnh metadata trước khi quyết định xoá, nhất là với món còn dùng được.',
            insights: [
                `${incomplete.length} món thiếu dữ liệu quan trọng.`,
                'Metadata sạch giúp phân biệt quần dài và quần ngắn, đồ mùa nóng và đồ mùa lạnh.'
            ],
            items: publicItems(incomplete, item => itemNote(item, 'Cần kiểm tra lại metadata'))
    });
}

function buildStaleCard(items) {
    const stale = items.filter(item => {
        const wornDays = daysSince(item.last_worn_date);
        const createdDays = daysSince(item.createdAt);
        return item.isFavorite ? false : (wornDays ? wornDays > 60 : createdDays > 90);
    });

    if (!stale.length) return null;
    const reviewItems = sortReviewFirst(stale);
    return makeCard({
            type: 'stale',
            priority: 'medium',
            title: 'Món lâu chưa mặc',
            reason: 'Các món này không có lịch mặc gần đây và cũng không được đánh dấu yêu thích. Đây chưa phải lý do để xoá ngay, nhưng là nhóm nên thử phối lại hoặc đưa vào danh sách xem xét.',
            action: 'Tick món bạn chắc chắn không còn hợp gu, sai size hoặc không còn dùng trong lịch sinh hoạt hiện tại.',
            insights: [
                `${stale.length} món không có tín hiệu sử dụng gần đây.`,
                'Món yêu thích được loại khỏi nhóm này để tránh xoá nhầm.'
            ],
            items: publicItems(reviewItems, item => itemNote(item, 'Ứng viên xem lại vì ít có lịch mặc gần đây'))
    });
}

function buildDuplicateCards(items) {
    const cards = [];
    const duplicateGroups = Object.values(groupBy(items, duplicateKey))
        .filter(group => group.length >= 2)
        .sort((a, b) => b.length - a.length);

    duplicateGroups.slice(0, 5).forEach(group => {
        const sample = group[0];
        const reviewItems = sortReviewFirst(group);
        const keepHint = reviewItems.find(item => item.isFavorite) || reviewItems[reviewItems.length - 1] || sample;
        cards.push(makeCard({
            type: 'duplicate',
            priority: group.length >= 4 ? 'high' : group.length >= 3 ? 'medium' : 'low',
            title: `Nhóm dễ bị trùng: ${labelCategory(sample.category)} ${labelColor(sample.color_family)}`,
            reason: `Nhóm này giống nhau ở nhiều tiêu chí cùng lúc: ${labelCategory(sample.category).toLowerCase()}, màu ${labelColor(sample.color_family).toLowerCase()}, style ${labelStyle(sample.style).toLowerCase()}, độ dài ${labelLength(sample.length)} và vai trò ${labelSeason(sample.season)}. Vì cùng chiếm một vai trò phối đồ, giữ quá nhiều món sẽ làm tủ đồ lặp lại mà không tăng nhiều outfit mới.`,
            action: 'Giữ món còn vừa vặn, dễ phối hoặc được mặc gần đây hơn; chỉ tick món ít dùng, không còn hợp form hoặc ảnh/metadata kém rõ.',
            insights: [
                `${group.length} món cùng vai trò phối đồ.`,
                'Rule này không gom quần dài với quần short chỉ vì cùng màu.',
                keepHint ? `Món nên cân nhắc giữ: ${displayItemName(keepHint)}.` : ''
            ],
            items: publicItems(reviewItems, item => itemNote(item, item === keepHint ? 'Có tín hiệu nên giữ hơn trong nhóm' : 'So sánh với các món cùng vai trò'))
        }));
    });

    return cards;
}

function canCompareVisualRole(left, right) {
    return categoryKey(left) === categoryKey(right)
        && lengthRole(left) === lengthRole(right)
        && seasonRole(left) === seasonRole(right);
}

function buildVisualDuplicateCards(items) {
    const cards = [];
    const hashItems = items.filter(item => isValidImageHash(item.image_hash));
    const pairs = [];

    for (let leftIndex = 0; leftIndex < hashItems.length; leftIndex += 1) {
        for (let rightIndex = leftIndex + 1; rightIndex < hashItems.length; rightIndex += 1) {
            const left = hashItems[leftIndex];
            const right = hashItems[rightIndex];
            if (!canCompareVisualRole(left, right)) continue;

            const distance = hammingDistance(left.image_hash, right.image_hash);
            const sameColorRole = colorKey(left) === colorKey(right);
            // A strict threshold and role checks prevent white-background product images
            // from being treated as duplicates merely because their silhouettes are alike.
            if (distance === null || distance > 4 || (!sameColorRole && distance > 1)) continue;

            pairs.push({ left, right, distance, similarity: similarityPercent(distance) });
        }
    }

    pairs
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 4)
        .forEach(({ left, right, distance, similarity }) => {
            const reviewItems = sortReviewFirst([left, right]);
            const keepHint = reviewItems.find(item => item.isFavorite) || reviewItems[reviewItems.length - 1];
            const reviewCandidate = reviewItems.find(item => String(item._id) !== String(keepHint._id)) || reviewItems[0];

            cards.push(makeCard({
                type: 'visual_duplicate',
                priority: distance <= 1 ? 'high' : 'medium',
                title: `Ảnh gần như trùng: ${labelCategory(left.category)} ${labelColor(left.color_family)}`,
                reason: `Hai ảnh có cấu trúc thị giác rất giống nhau (${similarity}% tương đồng) và cùng vai trò ${labelCategory(left.category).toLowerCase()} ${labelLength(left.length)} cho ${labelSeason(left.season)}. Đây là tín hiệu để đối chiếu hai món trực tiếp, không phải kết luận tự động rằng một món cần xoá.`,
                action: 'Mở chi tiết để so ảnh và form thực tế. Chỉ tick món là bản trùng, ảnh upload lặp hoặc món không còn vừa/còn dùng.',
                insights: [
                    `Visual hash chênh ${distance}/64 điểm.`,
                    'Đã loại trừ các món khác độ dài hoặc khác vai trò mùa.',
                    keepHint ? `Món có tín hiệu nên giữ: ${displayItemName(keepHint)}.` : ''
                ],
                items: publicItems([reviewCandidate], item => itemNote(item, 'Ảnh rất giống một món cùng vai trò; cần đối chiếu trước khi quyết định')),
                comparisonItems: publicItems([keepHint], item => itemNote(item, 'Món đối chiếu có tín hiệu nên giữ hơn')),
                visualEvidence: {
                    method: 'dhash',
                    distance,
                    similarity
                }
            }));
        });

    return {
        cards,
        hashedItemCount: hashItems.length,
        pairCount: pairs.length
    };
}

function buildColorCrowdCards(items) {
    const cards = [];
    const groups = Object.values(groupBy(items, item => [
        categoryKey(item),
        colorKey(item),
        lengthRole(item),
        seasonRole(item)
    ].join('|')))
        .filter(group => group.length >= 3)
        .sort((a, b) => b.length - a.length);

    groups.slice(0, 3).forEach(group => {
        const styles = new Set(group.map(styleKey));
        if (styles.size <= 1) return;
        const sample = group[0];
        cards.push(makeCard({
            type: 'color_overlap',
            priority: group.length >= 5 ? 'medium' : 'low',
            title: `Màu ${labelColor(sample.color_family).toLowerCase()} đang lặp trong ${labelCategory(sample.category).toLowerCase()}`,
            reason: `Các món này không hoàn toàn trùng style, nhưng cùng nhóm màu và cùng vai trò mùa/độ dài. Nếu bạn thường xuyên thấy outfit bị một màu, đây là nhóm nên kiểm tra để giữ lại những món có chất liệu, fit hoặc dịp mặc khác biệt thật sự.`,
            action: 'Không cần xoá nếu mỗi món phục vụ một dịp khác nhau. Chỉ tick món có vai trò quá giống món còn lại.',
            insights: [
                `${group.length} món cùng nhóm màu trong một nhóm đồ.`,
                `Có ${styles.size} style khác nhau, nên cần so sánh kỹ thay vì xoá theo màu.`
            ],
            items: publicItems(sortReviewFirst(group), item => itemNote(item, 'Kiểm tra xem màu này có đang lặp quá nhiều không'))
        }));
    });

    return cards;
}

function buildStyleOutlierCards(items, styleProfile) {
    const counts = Object.entries(groupBy(items, styleKey))
        .filter(([style]) => style && style !== 'unknown')
        .map(([style, group]) => ({ style, group, count: group.length }))
        .sort((a, b) => b.count - a.count);
    if (!counts.length || items.length < 6) return [];

    const dominant = counts[0];
    const dominantRatio = dominant.count / items.length;
    if (dominantRatio < 0.5 || dominant.count < 4) return [];

    const preferred = new Set((styleProfile?.preferredStyles || []).map(normalizeText));
    const outliers = counts
        .filter(entry => entry.count <= 2 && entry.style !== dominant.style)
        .flatMap(entry => entry.group)
        .filter(item => !item.isFavorite)
        .filter(item => preferred.size === 0 || !preferred.has(styleKey(item)));

    if (!outliers.length) return [];
    const dominantExamples = dominant.group.slice(0, 4);
    return [makeCard({
        type: 'style_conflict',
        priority: outliers.length >= 2 ? 'medium' : 'low',
        title: `Một vài món lệch khỏi nền style ${labelStyle(dominant.group[0].style).toLowerCase()}`,
        reason: `Tủ đồ hiện nghiêng mạnh về ${labelStyle(dominant.group[0].style).toLowerCase()} (${dominant.count}/${items.length} món). Các món bên dưới khác style và không được đánh dấu yêu thích, nên có thể khó phối nếu bạn không có đủ món đi kèm cùng ngôn ngữ.`,
        action: 'Không xoá chỉ vì khác style. Hãy giữ nếu món đó phục vụ dịp riêng rõ ràng; tick nếu nó làm tủ bị rời rạc và bạn hiếm khi mặc.',
        insights: [
            `Style chủ đạo chiếm ${Math.round(dominantRatio * 100)}% tủ đồ.`,
            'Mục tiêu là tối ưu khả năng phối, không ép toàn bộ tủ chỉ còn một phong cách.'
        ],
        items: publicItems(sortReviewFirst(outliers), item => itemNote(item, 'Lệch khỏi style chủ đạo, cần xem có dịp dùng thật không')),
        comparisonItems: publicItems(dominantExamples, item => itemNote(item, 'Ví dụ thuộc style chủ đạo để so sánh'))
    })];
}

function buildProfileMismatchCards(items, user) {
    const cards = [];
    const gender = normalizeText(user?.gender || '');
    const femaleOnly = items.filter(item => ['Vay', 'Dresses', 'Skirt', 'Dam'].includes(item.category));

    if (gender.includes('nam') && femaleOnly.length) {
        cards.push(makeCard({
            type: 'gender_mismatch',
            priority: 'high',
            title: 'Món có vẻ lệch hồ sơ nam',
            reason: 'Hồ sơ hiện là nam nhưng tủ đồ có váy/đầm/chân váy. Nếu đây là metadata nhận sai hoặc món không thuộc tủ của bạn, nhóm này nên được kiểm tra sớm để hệ thống không gợi ý outfit sai.',
            action: 'Nếu đây là món thật sự của bạn hoặc dùng cho dịp riêng, hãy giữ và chỉnh metadata. Nếu không dùng, có thể tick để xoá.',
            insights: [`${femaleOnly.length} món thuộc nhóm váy/đầm.`],
            items: publicItems(femaleOnly, item => itemNote(item, 'Có thể lệch hồ sơ hoặc sai metadata'))
        }));
    }

    return cards;
}

function buildGapCard(items) {
    const gaps = [];
    if (!hasAny(items, ['Tops', 'Ao'])) gaps.push('thiếu áo/top');
    if (!hasAny(items, ['Bottoms', 'Quan', 'Dresses', 'Vay'])) gaps.push('thiếu quần hoặc váy');
    if (!hasAny(items, ['Shoes', 'Giay'])) gaps.push('thiếu giày');
    if (items.length >= 4 && items.filter(item => item.color_family === 'Trung tinh').length / items.length < 0.25) {
        gaps.push('ít màu trung tính');
    }

    if (!gaps.length) return null;
    return makeCard({
            type: 'gap',
            priority: 'high',
            title: 'Khoảng trống trong tủ đồ',
            reason: `Cần bổ sung: ${gaps.join(', ')} để outfit dễ hoàn thiện hơn.`,
            action: 'Đây là gợi ý mua/sắp xếp, không cần xoá món nào ngay.',
            insights: [
                'Khoảng trống nên chuyển sang trang Cần mua thay vì xóa đồ hiện có.',
                'Dọn tủ tốt không chỉ là bỏ bớt, mà là cân bằng vai trò trong tủ.'
            ],
            items: []
    });
}

function buildCleanup(items, user = null, styleProfile = null) {
    const visual = buildVisualDuplicateCards(items);
    const cards = [
        buildMetadataCard(items),
        ...buildProfileMismatchCards(items, user),
        ...visual.cards,
        ...buildDuplicateCards(items),
        ...buildColorCrowdCards(items),
        ...buildStyleOutlierCards(items, styleProfile),
        buildStaleCard(items),
        buildGapCard(items)
    ].filter(Boolean);

    const styleCounts = groupBy(items, styleKey);
    const colorCounts = groupBy(items, colorKey);
    const dominantStyleEntry = Object.entries(styleCounts).sort((a, b) => b[1].length - a[1].length)[0];
    const dominantColorEntry = Object.entries(colorCounts).sort((a, b) => b[1].length - a[1].length)[0];

    return {
        summary: {
            total: items.length,
            issueCount: cards.length,
            favoriteCount: items.filter(item => item.isFavorite).length,
            cleanupScore: scoreFromCards(cards),
            visualHashCount: visual.hashedItemCount,
            visualDuplicateCount: visual.pairCount,
            dominantStyle: dominantStyleEntry ? {
                value: dominantStyleEntry[0],
                label: labelStyle(dominantStyleEntry[1][0]?.style),
                count: dominantStyleEntry[1].length
            } : null,
            dominantColor: dominantColorEntry ? {
                value: dominantColorEntry[0],
                label: labelColor(dominantColorEntry[1][0]?.color_family),
                count: dominantColorEntry[1].length
            } : null,
            categoryCounts: Object.entries(groupBy(items, categoryKey)).reduce((acc, [key, group]) => {
                acc[key] = group.length;
                return acc;
            }, {})
        },
        cards
    };
}

function normalizeAiCard(card, itemsById) {
    const ids = Array.isArray(card.itemIds)
        ? card.itemIds.map(id => String(id)).filter(id => itemsById.has(id)).slice(0, 8)
        : [];
    const comparisonIds = Array.isArray(card.comparisonItemIds)
        ? card.comparisonItemIds.map(id => String(id)).filter(id => itemsById.has(id)).slice(0, 6)
        : [];

    return {
        type: ['duplicate', 'similar', 'visual_duplicate', 'color_overlap', 'gender_mismatch', 'rarely_used', 'stale', 'metadata', 'gap', 'style_conflict'].includes(card.type)
            ? card.type
            : 'metadata',
        priority: ['high', 'medium', 'low'].includes(card.priority) ? card.priority : 'medium',
        title: String(card.title || 'Gợi ý dọn tủ').slice(0, 90),
        reason: String(card.reason || 'AI phát hiện nhóm món cần xem lại.').slice(0, 900),
        action: String(card.action || 'Xem lại các món được gợi ý.').slice(0, 260),
        insights: Array.isArray(card.insights)
            ? card.insights.map(item => String(item || '').trim()).filter(Boolean).slice(0, 4)
            : [],
        itemIds: ids,
        items: ids.map(id => itemsById.get(id)),
        comparisonItems: comparisonIds.map(id => itemsById.get(id))
    };
}

function buildRuleAiCards(items, user, styleProfile) {
    return buildCleanup(items, user, styleProfile).cards;
}

function cardKey(card) {
    const ids = (card.items || []).map(item => item._id).sort().join(',');
    return `${card.type}|${card.title}|${ids}`;
}

function extractJson(text) {
    const raw = String(text || '').trim();
    try {
        return JSON.parse(raw);
    } catch {
        const match = raw.match(/\{[\s\S]*\}/);
        if (!match) return null;
        try {
            return JSON.parse(match[0]);
        } catch {
            return null;
        }
    }
}

async function buildAiCleanup(items, user, styleProfile, ruleBaseline = []) {
    const itemPayload = items.slice(0, 80).map(item => ({
        id: String(item._id),
        name: displayItemName(item),
        originalName: item.originalName || '',
        category: labelCategory(item.category),
        rawCategory: item.category,
        style: item.style,
        occasion: item.occasion,
        color_family: labelColor(item.color_family),
        rawColorFamily: item.color_family,
        pattern: item.pattern,
        season: item.season,
        material: item.material,
        fit: item.fit,
        length: item.length,
        warmth_level: item.warmth_level,
        isFavorite: item.isFavorite,
        last_worn_days: daysSince(item.last_worn_date),
        created_days: daysSince(item.createdAt),
        detected_tags: item.detected_tags || []
    }));
    const rulePayload = ruleBaseline.slice(0, 8).map(card => ({
        type: card.type,
        priority: card.priority,
        title: card.title,
        reason: card.reason,
        itemIds: (card.items || []).map(item => item._id),
        comparisonItemIds: (card.comparisonItems || []).map(item => item._id)
    }));

    const prompt = `
Bạn là stylist AI đang giúp dọn tủ đồ cá nhân. Hãy phân tích metadata, không cần nhìn ảnh.

User:
- gender: ${user?.gender || 'chưa rõ'}
- birthYear: ${user?.birthYear || 'chưa rõ'}
- preferredStyles: ${(styleProfile?.preferredStyles || []).join(', ') || 'chưa chọn'}
- preferredColors: ${(styleProfile?.preferredColors || []).join(', ') || 'chưa chọn'}
- notes: ${styleProfile?.notes || 'không có'}

Ràng buộc:
- Trả lời tiếng Việt có dấu.
- Nếu user là nam mà có váy/đầm/skirt/dresses không hợp hồ sơ, tạo gợi ý type "gender_mismatch".
- Tìm nhóm đồ trùng màu/loại/phong cách, type "duplicate" hoặc "color_overlap".
- Không kết luận trùng chỉ vì cùng màu. Ví dụ 2 quần xám nhưng một quần dài cho thu đông/mưa lạnh và một quần short cho nắng nóng/xuân hè thì phải xem là bổ sung vai trò, không nên khuyên xóa.
- Khi nói trùng, phải nêu rõ giống ở tiêu chí nào: nhóm đồ, màu, style, độ dài, mùa, chất liệu, fit, dịp mặc hoặc lịch sử mặc.
- Nếu phần lớn tủ theo một style nhưng có 1-2 món lệch style, tạo "style_conflict" chỉ khi món đó khó phối với nền tủ và không có dịp dùng rõ.
- Tìm món metadata lạ hoặc xung đột ngữ cảnh, type "style_conflict" hoặc "metadata".
- Không đề xuất xoá món yêu thích trừ khi thật sự có vấn đề rõ.
- Chỉ dùng item id có trong danh sách.
- Mỗi card tối đa 8 itemIds.
- Có thể thêm comparisonItemIds để frontend hiển thị các món đem ra so sánh với nhóm đang xem.
- Nếu rule_baseline đã phát hiện vấn đề hợp lý, giữ hoặc diễn giải lại, không bỏ qua tùy tiện.

Danh sách item:
${JSON.stringify(itemPayload)}

Rule baseline từ hệ thống:
${JSON.stringify(rulePayload)}

Chỉ trả JSON:
{
  "cards": [
    {
      "type": "duplicate|similar|color_overlap|gender_mismatch|rarely_used|stale|metadata|gap|style_conflict",
      "priority": "high|medium|low",
      "title": "tiêu đề ngắn",
      "reason": "lý do cụ thể",
      "action": "nên làm gì",
      "insights": ["ý chính ngắn"],
      "itemIds": ["id"],
      "comparisonItemIds": ["id"]
    }
  ]
}`;

    const completion = await withGroqRotation(groq => groq.chat.completions.create({
        model: process.env.GROQ_TEXT_MODEL || 'qwen/qwen3.8-27b',
        response_format: { type: 'json_object' },
        messages: [
            { role: 'system', content: 'Bạn là AI stylist Việt Nam. Luôn trả JSON hợp lệ, tiếng Việt có dấu.' },
            { role: 'user', content: prompt }
        ],
        temperature: 0.25,
        max_tokens: 1800
    }));

    const parsed = extractJson(completion.choices?.[0]?.message?.content);
    return Array.isArray(parsed?.cards) ? parsed.cards : [];
}

function getLocalUploadPath(imageUrl) {
    if (!imageUrl || !imageUrl.includes('/uploads/')) return null;
    const filename = path.basename(imageUrl);
    return path.join(__dirname, '..', '..', 'uploads', filename);
}

async function hydrateImageHashes(items) {
    const pending = items.filter(item => !isValidImageHash(item.image_hash));
    if (!pending.length) return { hashedCount: items.filter(item => isValidImageHash(item.image_hash)).length, skippedCount: 0 };

    const updates = [];
    let skippedCount = 0;

    await Promise.all(pending.map(async item => {
        const localPath = getLocalUploadPath(item.image_url);
        if (!localPath || !fs.existsSync(localPath)) {
            skippedCount += 1;
            return;
        }

        try {
            const imageHash = await createImageHash(localPath);
            item.image_hash = imageHash;
            updates.push({
                updateOne: {
                    filter: { _id: item._id },
                    update: { $set: { image_hash: imageHash } }
                }
            });
        } catch (error) {
            skippedCount += 1;
            console.warn(`Image hash skipped for cleanup item ${item._id}:`, error.message);
        }
    }));

    if (updates.length) await WardrobeItem.bulkWrite(updates, { ordered: false });

    return {
        hashedCount: items.filter(item => isValidImageHash(item.image_hash)).length,
        skippedCount
    };
}

const getCleanup = async (req, res) => {
    try {
        const [items, user, styleProfile] = await Promise.all([
            WardrobeItem.find({ userId: req.user._id }).sort({ createdAt: -1 }),
            User.findById(req.user._id),
            StyleProfile.findOne({ userId: req.user._id })
        ]);
        await hydrateImageHashes(items);
        res.json({ source: 'rules', ...buildCleanup(items, user, styleProfile) });
    } catch (error) {
        console.error('Wardrobe cleanup error:', error);
        res.status(500).json({ error: 'Lỗi server khi phân tích dọn tủ' });
    }
};

const scanWithAi = async (req, res) => {
    try {
        const [items, user, styleProfile] = await Promise.all([
            WardrobeItem.find({ userId: req.user._id }).sort({ createdAt: -1 }),
            User.findById(req.user._id),
            StyleProfile.findOne({ userId: req.user._id })
        ]);
        await hydrateImageHashes(items);

        const itemsById = new Map(items.map(item => [String(item._id), publicItem(item)]));
        const ruleBaseline = buildRuleAiCards(items, user, styleProfile);
        let source = 'groq';
        let rawCards = [];
        let cards = [];

        try {
            rawCards = await buildAiCleanup(items, user, styleProfile, ruleBaseline);
            const normalizedAiCards = rawCards
                .map(card => normalizeAiCard(card, itemsById))
                .filter(card => card.type === 'gap' || card.items.length > 0);
            const merged = [...ruleBaseline, ...normalizedAiCards];
            const seen = new Set();
            cards = merged.filter(card => {
                const key = cardKey(card);
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });
        } catch (error) {
            console.error('Groq cleanup scan error:', error.message || error);
            source = 'rule-fallback';
            cards = ruleBaseline;
        }

        if (!cards.length) {
            cards = ruleBaseline;
            if (source === 'groq') source = 'groq+rules';
        }

        cards = cards.slice(0, 10);

        res.json({
            source,
            summary: {
                total: items.length,
                issueCount: cards.length,
                favoriteCount: items.filter(item => item.isFavorite).length,
                cleanupScore: scoreFromCards(cards)
            },
            cards
        });
    } catch (error) {
        console.error('AI wardrobe cleanup error:', error);
        res.status(500).json({ error: 'Lỗi server khi AI phân tích dọn tủ' });
    }
};

const deleteItemsBulk = async (req, res) => {
    try {
        const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String).slice(0, 50) : [];
        if (!ids.length) return res.status(400).json({ error: 'Chưa chọn món để xoá' });

        const items = await WardrobeItem.find({ _id: { $in: ids }, userId: req.user._id });
        await WardrobeItem.deleteMany({ _id: { $in: items.map(item => item._id) }, userId: req.user._id });

        items.forEach(item => {
            const uploadPath = getLocalUploadPath(item.image_url);
            if (uploadPath && fs.existsSync(uploadPath)) {
                fs.unlinkSync(uploadPath);
            }
        });

        res.json({ message: `Đã xoá ${items.length} món khỏi tủ đồ`, deletedCount: items.length });
    } catch (error) {
        console.error('Bulk wardrobe delete error:', error);
        res.status(500).json({ error: 'Lỗi server khi xoá nhiều món' });
    }
};

module.exports = {
    getCleanup,
    scanWithAi,
    deleteItemsBulk
};
