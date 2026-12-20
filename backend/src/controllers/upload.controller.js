const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const WardrobeItem = require('../models/WardrobeItem');
const { getGroqApiKeys, withGroqRotation } = require('../services/groqClient');
const { createImageHash } = require('../services/imageHash.service');

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const visionModel = process.env.GROQ_VISION_MODEL || 'qwen/qwen3.8-27b';

const allowedValues = {
    category: ['Tops', 'Bottoms', 'Outerwear', 'Dresses', 'Shoes', 'Accessories'],
    style: ['Casual', 'Formal', 'Streetwear', 'Minimalist', 'Sporty', 'Vintage'],
    occasion: ['Hang ngay', 'Cong so', 'Di choi', 'Hen ho', 'Tiec tung', 'The thao'],
    color_family: ['Trung tinh', 'Sang mau', 'Toi mau', 'Pastel', 'Noi bat'],
    pattern: ['Tron', 'Ke soc', 'Caro', 'Cham bi', 'Hoa tiet'],
    season: ['Bon mua', 'Xuan', 'Ha', 'Thu', 'Dong'],
    fit: ['Regular', 'Slim-fit', 'Oversized', 'Relaxed'],
    length: ['Ngan', 'Vua', 'Dai']
};

const defaultAnalysis = {
    category: 'Tops',
    style: 'Casual',
    occasion: 'Hang ngay',
    color_family: 'Trung tinh',
    hex_color: '#111827',
    pattern: 'Tron',
    season: 'Bon mua',
    material: 'Chưa rõ',
    fit: 'Regular',
    length: 'Vua',
    warmth_level: 2,
    detected_tags: [],
    confidence: 0.4,
    note: 'Metadata mặc định, hãy chỉnh lại trước khi lưu.'
};

const materialLabels = {
    cotton: 'Vải cotton',
    wool: 'Len',
    nylon: 'Vải nylon',
    polyester: 'Vải polyester',
    denim: 'Denim',
    leather: 'Da',
    fleece: 'Nỉ',
    linen: 'Vải lanh',
    silk: 'Lụa',
    knit: 'Len dệt kim',
    canvas: 'Vải canvas',
    spandex: 'Vải co giãn'
};

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, '../../uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 3
    },
    fileFilter: function (req, file, cb) {
        if (!allowedMimeTypes.includes(file.mimetype)) {
            return cb(new Error('Chi ho tro anh JPG, PNG, WEBP hoac AVIF'));
        }
        cb(null, true);
    }
});

const analyzeUpload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },
    fileFilter: function (req, file, cb) {
        if (!allowedMimeTypes.includes(file.mimetype)) {
            return cb(new Error('Chi ho tro anh JPG, PNG, WEBP hoac AVIF'));
        }
        cb(null, true);
    }
});

function pickAllowed(group, value, fallback) {
    return allowedValues[group].includes(value) ? value : fallback;
}

function clampWarmth(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return 2;
    return Math.min(5, Math.max(1, Math.round(number)));
}

function normalizeMaterial(value) {
    const text = String(value || defaultAnalysis.material).trim();
    const key = text.toLowerCase();
    return materialLabels[key] || text.slice(0, 60);
}

function parseJson(content) {
    const raw = String(content || '').trim();
    const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced) return JSON.parse(fenced[1]);

    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
        return JSON.parse(raw.slice(start, end + 1));
    }

    return JSON.parse(raw);
}

async function toVisionDataUrl(file) {
    if (file.mimetype === 'image/avif') {
        const jpegBuffer = await sharp(file.buffer)
            .rotate()
            .resize({ width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true })
            .jpeg({ quality: 88 })
            .toBuffer();

        return `data:image/jpeg;base64,${jpegBuffer.toString('base64')}`;
    }

    return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
}

function normalizeAnalysis(input = {}) {
    const hex = String(input.hex_color || defaultAnalysis.hex_color).trim();
    const detectedTags = Array.isArray(input.detected_tags)
        ? input.detected_tags.map(item => String(item).trim()).filter(Boolean).slice(0, 8)
        : [];

    return {
        category: pickAllowed('category', input.category, defaultAnalysis.category),
        style: pickAllowed('style', input.style, defaultAnalysis.style),
        occasion: pickAllowed('occasion', input.occasion, defaultAnalysis.occasion),
        color_family: pickAllowed('color_family', input.color_family, defaultAnalysis.color_family),
        hex_color: /^#[0-9a-f]{6}$/i.test(hex) ? hex : defaultAnalysis.hex_color,
        pattern: pickAllowed('pattern', input.pattern, defaultAnalysis.pattern),
        season: pickAllowed('season', input.season, defaultAnalysis.season),
        material: normalizeMaterial(input.material),
        fit: pickAllowed('fit', input.fit, defaultAnalysis.fit),
        length: pickAllowed('length', input.length, defaultAnalysis.length),
        warmth_level: clampWarmth(input.warmth_level),
        detected_tags: detectedTags,
        confidence: Math.min(1, Math.max(0, Number(input.confidence) || defaultAnalysis.confidence)),
        note: String(input.note || '').slice(0, 160)
    };
}

async function analyzeClothingImage(file) {
    if (getGroqApiKeys().length === 0) {
        return { ...defaultAnalysis, source: 'fallback' };
    }

    const dataUrl = await toVisionDataUrl(file);
    const prompt = `/no_think
Bạn là AI stylist phân tích ảnh quần áo. Hãy nhận diện 1 món đồ chính trong ảnh.
Không giải thích. Không markdown. Dòng cuối cùng phải là JSON object hợp lệ.

Chỉ được dùng các giá trị enum sau cho các trường code:
- category: ${allowedValues.category.join(', ')}
- style: ${allowedValues.style.join(', ')}
- occasion: ${allowedValues.occasion.join(', ')}
- color_family: ${allowedValues.color_family.join(', ')}
- pattern: ${allowedValues.pattern.join(', ')}
- season: ${allowedValues.season.join(', ')}
- fit: ${allowedValues.fit.join(', ')}
- length: ${allowedValues.length.join(', ')}

Schema:
{
  "category": "Tops",
  "style": "Casual",
  "occasion": "Hang ngay",
  "color_family": "Trung tinh",
  "hex_color": "#111827",
  "pattern": "Tron",
  "season": "Bon mua",
  "material": "Cotton",
  "fit": "Regular",
  "length": "Vua",
  "warmth_level": 2,
  "detected_tags": ["ao thun", "trang"],
  "confidence": 0.86,
  "note": "Ghi chú ngắn bằng tiếng Việt có dấu"
}

Trường material và note phải viết bằng tiếng Việt có dấu nếu phù hợp.
Nếu ảnh không rõ, hãy chọn giá trị gần đúng nhất và confidence thấp.`;

    const completion = await withGroqRotation((groq) => (
        groq.chat.completions.create({
            model: visionModel,
            messages: [{
                role: 'user',
                content: [
                    { type: 'text', text: prompt },
                    { type: 'image_url', image_url: { url: dataUrl } }
                ]
            }],
            temperature: 0.2,
            max_tokens: 1200,
            reasoning_effort: 'none'
        })
    ));

    const parsed = parseJson(completion.choices?.[0]?.message?.content);
    return { ...normalizeAnalysis(parsed), source: 'groq', model: visionModel };
}

const analyzeUploadImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Vui long chon 1 anh de phan tich' });
        }

        try {
            const analysis = await analyzeClothingImage(req.file);
            return res.json({ status: 'success', analysis });
        } catch (error) {
            console.error('Groq vision analyze error:', error.message);
            return res.json({
                status: 'fallback',
                analysis: {
                    ...defaultAnalysis,
                    source: 'fallback',
                    note: 'AI chưa phân tích được ảnh này, bạn có thể nhập thủ công.'
                }
            });
        }
    } catch (error) {
        console.error('Analyze Upload Error:', error);
        res.status(500).json({ error: error.message });
    }
};

const uploadImages = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'Vui long chon it nhat 1 anh' });
        }

        const {
            category = 'Tops',
            pattern = 'Tron',
            season = 'Bon mua',
            occasion = 'Hang ngay',
            material = 'Chưa rõ',
            style = 'Casual',
            fit = 'Regular',
            length = 'Vua',
            warmth_level = 2,
            color_family = 'Trung tinh',
            hex_color,
            detected_tags,
            metadata_source = 'manual'
        } = req.body;

        const results = [];

        for (const file of req.files) {
            try {
                const localImageUrl = `https://site--ai-stylist-backend--2dnl9v6txccw.code.run/uploads/${file.filename}`;
                const colors = hex_color ? [hex_color] : [];
                let imageHash;

                try {
                    imageHash = await createImageHash(file.path);
                } catch (hashError) {
                    // Hashing helps cleanup only; never block a valid wardrobe upload.
                    console.warn(`Image hash skipped for ${file.originalname}:`, hashError.message);
                }

                const newItem = new WardrobeItem({
                    userId: req.user._id,
                    originalName: file.originalname,
                    image_url: localImageUrl,
                    image_hash: imageHash,
                    category,
                    hex_colors: colors,
                    detected_tags: detected_tags ? String(detected_tags).split(',').map(item => item.trim()).filter(Boolean) : [],
                    pattern,
                    season,
                    occasion,
                    material,
                    style,
                    fit,
                    length,
                    warmth_level: Number(warmth_level) || 2,
                    color_family,
                    metadata_source: metadata_source === 'imported' ? 'imported' : 'manual'
                });
                await newItem.save();

                results.push({
                    originalName: file.originalname,
                    status: 'success',
                    data: {
                        image_url: localImageUrl,
                        hex_colors: colors,
                        category
                    }
                });
            } catch (err) {
                console.error(`Upload item error for ${file.originalname}:`, err.message);
                results.push({
                    originalName: file.originalname,
                    status: 'error',
                    error: err.message
                });
            }
        }

        res.json({ message: 'Upload hoan tat', results });
    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    analyzeUpload,
    upload,
    analyzeUploadImage,
    uploadImages
};
