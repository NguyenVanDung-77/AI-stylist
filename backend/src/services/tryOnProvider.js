const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const uploadRoot = path.resolve(__dirname, '../../uploads');

function ensureTempDir() {
    const tempDir = path.resolve(uploadRoot, 'tryon-temp');
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
    return tempDir;
}

function toAbsoluteUploadPath(imageUrl) {
    if (!imageUrl) return null;
    const filename = path.basename(imageUrl);
    const fullPath = path.resolve(uploadRoot, filename);
    if (!fullPath.startsWith(uploadRoot)) return null;
    return fullPath;
}

async function remoteToTempJpg(imageUrl, prefix = 'remote') {
    const response = await fetch(imageUrl);
    if (!response.ok) throw new Error(`Không tải được ảnh kết quả AI: ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    const output = path.join(ensureTempDir(), `${prefix}-${Date.now()}-${Math.round(Math.random() * 1E9)}.jpg`);
    await sharp(buffer)
        .rotate()
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 92 })
        .toFile(output);
    return output;
}

async function resolveImagePath(imageUrl, prefix) {
    if (!imageUrl) return null;
    if (/^https?:\/\//.test(imageUrl)) return remoteToTempJpg(imageUrl, prefix);
    return toAbsoluteUploadPath(imageUrl);
}

function parseJsonEnv(name, fallback = {}) {
    try {
        return process.env[name] ? JSON.parse(process.env[name]) : fallback;
    } catch {
        return fallback;
    }
}

function extractOutputUrl(result) {
    const data = result?.output ?? result?.data ?? result?.image ?? result?.images ?? result;
    const flat = Array.isArray(data) ? data.flat(Infinity) : [data];

    for (const item of flat) {
        if (!item) continue;
        if (typeof item === 'string' && /^https?:\/\//.test(item)) return item;
        if (typeof item === 'object') {
            if (item.url) return item.url;
            if (Array.isArray(item.result_url)) {
                const url = item.result_url.flat(Infinity).find(value => typeof value === 'string' && /^https?:\/\//.test(value));
                if (url) return url;
            }
            if (typeof item.result_url === 'string' && /^https?:\/\//.test(item.result_url)) return item.result_url;
            if (item.image?.url) return item.image.url;
            if (item.path && /^https?:\/\//.test(item.path)) return item.path;
            if (item.name && /^https?:\/\//.test(item.name)) return item.name;
        }
    }
    return null;
}

async function imageToDataUrl(filePath) {
    const buffer = await sharp(filePath)
        .rotate()
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 92 })
        .toBuffer();
    return `data:image/jpeg;base64,${buffer.toString('base64')}`;
}

async function imageToInlineData(filePath) {
    const buffer = await sharp(filePath)
        .rotate()
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 92 })
        .toBuffer();
    return {
        mime_type: 'image/jpeg',
        data: buffer.toString('base64')
    };
}

async function imageToTempJpg(filePath, prefix) {
    const output = path.join(ensureTempDir(), `${prefix}-${Date.now()}-${Math.round(Math.random() * 1E9)}.jpg`);
    await sharp(filePath)
        .rotate()
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 92 })
        .toFile(output);
    return output;
}

async function imageToJpegBlob(filePath) {
    const buffer = await sharp(filePath)
        .rotate()
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 92 })
        .toBuffer();
    return new Blob([buffer], { type: 'image/jpeg' });
}

async function imageToLightXJpegBuffer(filePath) {
    return sharp(filePath)
        .rotate()
        .flatten({ background: '#ffffff' })
        .resize({
            width: 1024,
            height: 1400,
            fit: 'inside',
            withoutEnlargement: false
        })
        .jpeg({ quality: 92 })
        .toBuffer();
}

function extractGeminiImage(result) {
    const candidates = [];
    const visit = (value) => {
        if (!value || typeof value !== 'object') return;
        if (value.data && typeof value.data === 'string') {
            candidates.push({
                data: value.data,
                mimeType: value.mime_type || value.mimeType || value.media_type || value.mediaType || 'image/png'
            });
        }
        if (value.inlineData?.data) {
            candidates.push({
                data: value.inlineData.data,
                mimeType: value.inlineData.mimeType || value.inlineData.mime_type || 'image/png'
            });
        }
        if (value.inline_data?.data) {
            candidates.push({
                data: value.inline_data.data,
                mimeType: value.inline_data.mime_type || value.inline_data.mimeType || 'image/png'
            });
        }
        for (const nested of Object.values(value)) {
            if (Array.isArray(nested)) nested.forEach(visit);
            else if (nested && typeof nested === 'object') visit(nested);
        }
    };

    visit(result);
    return candidates.find(item => item.mimeType.startsWith('image/') && item.data.length > 1000) || null;
}

async function saveGeminiImage(image) {
    const outputName = `tryon-gemini-${Date.now()}-${Math.round(Math.random() * 1E9)}.jpg`;
    const outputPath = path.join(uploadRoot, outputName);
    await sharp(Buffer.from(image.data, 'base64'))
        .rotate()
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 92 })
        .toFile(outputPath);
    return `/uploads/${outputName}`;
}

function normalizeCategory(category = '') {
    return String(category)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim();
}

function inferGeminiGarmentTarget(category = '') {
    const normalized = normalizeCategory(category);
    if (['bottoms', 'quan'].includes(normalized)) return 'lower-body pants/shorts area';
    if (['dresses', 'vay'].includes(normalized)) return 'full-body dress area';
    return 'upper-body top/jacket area';
}

function getGeminiKeys() {
    return (process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || '')
        .split(',')
        .map(key => key.trim())
        .filter(Boolean);
}

let mirragoTokenCache = {
    token: null,
    expiresAt: 0
};

async function getMirragoAccessToken() {
    if (mirragoTokenCache.token && Date.now() < mirragoTokenCache.expiresAt - 60000) {
        return mirragoTokenCache.token;
    }

    const baseUrl = process.env.MIRRAGO_BASE_URL || 'https://api.mirrago.com';
    const response = await fetch(`${baseUrl}/oauth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            client_id: process.env.MIRRAGO_CLIENT_ID,
            client_secret: process.env.MIRRAGO_CLIENT_SECRET,
            grant_type: 'client_credentials'
        })
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.access_token) {
        throw new Error(payload.message || payload.error || `Mirrago token lỗi: ${response.status}`);
    }

    mirragoTokenCache = {
        token: payload.access_token,
        expiresAt: Date.now() + (Number(payload.expires_in) || 3600) * 1000
    };
    return mirragoTokenCache.token;
}

async function callMirragoTryOn({ personImagePath, garmentImagePath }) {
    if (!process.env.MIRRAGO_CLIENT_ID || !process.env.MIRRAGO_CLIENT_SECRET) {
        throw new Error('Mirrago chưa được cấu hình Client ID hoặc Client Secret.');
    }

    const baseUrl = process.env.MIRRAGO_BASE_URL || 'https://api.mirrago.com';
    const token = await getMirragoAccessToken();
    const form = new FormData();
    form.append('target_image', await imageToJpegBlob(personImagePath), 'target.jpg');
    form.append('garment_image', await imageToJpegBlob(garmentImagePath), 'garment.jpg');
    form.append('background', process.env.MIRRAGO_BACKGROUND || 'false');
    form.append('username', process.env.MIRRAGO_USERNAME || 'ai-stylist-local');

    const createRes = await fetch(`${baseUrl}/v1/mirrago/generate-image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form
    });

    const created = await createRes.json().catch(() => ({}));
    if (!createRes.ok || !created.job_id) {
        throw new Error(created.message || created.error || `Mirrago tạo job lỗi: ${createRes.status}`);
    }

    const timeoutMs = Number(process.env.MIRRAGO_TRYON_TIMEOUT_MS) || 120000;
    const pollMs = Number(process.env.MIRRAGO_TRYON_POLL_MS) || 3000;
    const startedAt = Date.now();
    let job = created;

    while (Date.now() - startedAt < timeoutMs) {
        await new Promise(resolve => setTimeout(resolve, pollMs));
        const pollRes = await fetch(`${baseUrl}/v1/mirrago/job/${created.job_id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        job = await pollRes.json().catch(() => ({}));
        if (!pollRes.ok) throw new Error(job.message || job.error || `Mirrago poll lỗi: ${pollRes.status}`);

        const status = String(job.status || '').toLowerCase();
        if (status.startsWith('completed') || job.result_url) {
            const imageUrl = extractOutputUrl(job);
            if (!imageUrl) throw new Error('Mirrago hoàn tất nhưng không trả về URL ảnh.');
            return {
                provider: 'mirrago',
                resultImageUrl: imageUrl,
                note: 'Ảnh thử đồ được tạo bằng Mirrago AI.'
            };
        }
        if (['failed', 'error', 'canceled', 'cancelled'].includes(status)) {
            throw new Error(job.error_msg?.error || job.error_msg || 'Mirrago chưa tạo được ảnh.');
        }
    }

    throw new Error('Mirrago xử lý quá lâu.');
}

async function callHuggingFaceTryOn({ personImagePath, garmentImagePath, prompt }) {
    const spaces = (process.env.HF_TRYON_SPACES || process.env.HF_TRYON_SPACE || 'yisol/IDM-VTON')
        .split(',')
        .map(space => space.trim())
        .filter(Boolean);
    const endpoint = process.env.HF_TRYON_ENDPOINT || '/tryon';
    let lastError;

    for (const space of spaces) {
        try {
            const { Client, handle_file } = await import('@gradio/client');
            const client = await Client.connect(space, {
                token: process.env.HF_TOKEN || undefined
            });
            const personJpg = await imageToTempJpg(personImagePath, 'person');
            const garmentJpg = await imageToTempJpg(garmentImagePath, 'garment');
            const result = await client.predict(endpoint, {
                dict: { background: handle_file(personJpg), layers: [], composite: null },
                garm_img: handle_file(garmentJpg),
                garment_des: prompt || 'Virtual try-on outfit',
                is_checked: true,
                is_checked_crop: false,
                denoise_steps: Number(process.env.HF_TRYON_DENOISE_STEPS) || 30,
                seed: Number(process.env.HF_TRYON_SEED) || 42
            });

            const imageUrl = extractOutputUrl(result);
            if (!imageUrl) throw new Error('Provider không trả về URL ảnh.');
            return {
                provider: `huggingface:${space}`,
                resultImageUrl: imageUrl,
                note: 'Ảnh thử đồ được tạo bằng AI.'
            };
        } catch (error) {
            lastError = error;
        }
    }

    throw lastError || new Error('Hugging Face chưa tạo được ảnh.');
}

async function callHfCatvtonTryOn({ personImagePath, garmentImagePath }) {
    const space = process.env.HF_CATVTON_SPACE || 'zhengchong/CatVTON';
    const endpoint = process.env.HF_CATVTON_ENDPOINT || '/submit_function';
    const { Client, handle_file } = await import('@gradio/client');
    const client = await Client.connect(space, {
        token: process.env.HF_TOKEN || undefined
    });
    const personJpg = await imageToTempJpg(personImagePath, 'catvton-person');
    const garmentJpg = await imageToTempJpg(garmentImagePath, 'catvton-garment');
    const personFile = handle_file(personJpg);
    const result = await client.predict(endpoint, {
        person_image: { background: personFile, layers: [], composite: personFile },
        cloth_image: handle_file(garmentJpg),
        cloth_type: process.env.HF_CATVTON_CLOTH_TYPE || 'upper',
        num_inference_steps: Number(process.env.HF_CATVTON_STEPS) || 30,
        guidance_scale: Number(process.env.HF_CATVTON_GUIDANCE) || 2.5,
        seed: Number(process.env.HF_CATVTON_SEED) || 42,
        show_type: 'result only'
    });

    const imageUrl = extractOutputUrl(result);
    if (!imageUrl) throw new Error('CatVTON không trả về URL ảnh.');
    return {
        provider: `hf-catvton:${space}`,
        resultImageUrl: imageUrl,
        note: 'Ảnh thử đồ được tạo bằng AI.'
    };
}

async function callGeminiImageTryOn({ personImagePath, garmentImagePath, prompt, garment }) {
    const keys = getGeminiKeys();
    if (!keys.length) {
        throw new Error('Gemini chưa được cấu hình API key.');
    }

    const model = process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image';
    const target = inferGeminiGarmentTarget(garment?.category);
    const personImage = await imageToInlineData(personImagePath);
    const garmentImage = await imageToInlineData(garmentImagePath);
    const instruction = [
        'Create one realistic fashion virtual try-on image.',
        'Use image 1 as the person reference. Preserve the person identity, face, body proportions, pose, lighting, and camera angle as much as possible.',
        `Use image 2 as the exact garment reference and apply it only to the ${target}.`,
        'Do not add extra text, logos, borders, UI, collage layout, or explanation in the image.',
        'Keep the result clean, natural, full-body or upper-body fashion photo, suitable for a personal stylist app.',
        prompt || ''
    ].filter(Boolean).join(' ');

    const body = JSON.stringify({
            model,
            input: [
                { type: 'text', text: instruction },
                { type: 'image', ...personImage },
                { type: 'image', ...garmentImage }
            ],
            response_format: {
                type: 'image',
                mime_type: 'image/jpeg',
                image_size: process.env.GEMINI_IMAGE_SIZE || '1K',
                aspect_ratio: process.env.GEMINI_IMAGE_ASPECT_RATIO || '3:4'
            }
        });

    let lastError;
    for (const key of keys) {
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': key
            },
            body
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            lastError = new Error(payload.error?.message || payload.message || `Gemini tạo ảnh lỗi: ${response.status}`);
            continue;
        }

        const image = extractGeminiImage(payload);
        if (!image) {
            const text = payload.output_text || payload.text || payload.candidates?.[0]?.content?.parts?.[0]?.text;
            lastError = new Error(text ? `Gemini chưa trả về ảnh: ${text}` : 'Gemini không trả về dữ liệu ảnh.');
            continue;
        }

        const resultImageUrl = await saveGeminiImage(image);
        return {
            provider: 'gemini',
            resultImageUrl,
            note: 'Ảnh thử đồ được tạo bằng Gemini Image. Đây là ảnh mix/sinh lại theo ngữ cảnh, không chính xác tuyệt đối như API try-on chuyên dụng.'
        };
    }

    throw lastError || new Error('Gemini chưa tạo được ảnh.');
}

function inferReplicateCategory(category = '') {
    const normalized = normalizeCategory(category);
    if (['bottoms', 'quan'].includes(normalized)) return 'lower_body';
    if (['dresses', 'vay'].includes(normalized)) return 'dresses';
    return 'upper_body';
}

async function callReplicateTryOn({ personImagePath, garmentImagePath, prompt, garment }) {
    if (!process.env.REPLICATE_API_TOKEN || !process.env.REPLICATE_TRYON_VERSION) {
        throw new Error('Replicate chưa được cấu hình token hoặc model version.');
    }

    const personField = process.env.REPLICATE_TRYON_PERSON_FIELD || 'model_image';
    const garmentField = process.env.REPLICATE_TRYON_GARMENT_FIELD || 'garment_image';
    const promptField = process.env.REPLICATE_TRYON_PROMPT_FIELD || 'garment_des';
    const categoryField = process.env.REPLICATE_TRYON_CATEGORY_FIELD;
    const extraInput = parseJsonEnv('REPLICATE_TRYON_EXTRA_JSON');
    const input = {
        ...extraInput,
        [personField]: await imageToDataUrl(personImagePath),
        [garmentField]: await imageToDataUrl(garmentImagePath)
    };
    if (promptField) input[promptField] = prompt || 'Virtual try-on outfit';
    if (categoryField) input[categoryField] = inferReplicateCategory(garment?.category);

    const createRes = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
            Authorization: `Token ${process.env.REPLICATE_API_TOKEN}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            version: process.env.REPLICATE_TRYON_VERSION,
            input
        })
    });
    if (!createRes.ok) throw new Error(`Replicate tạo prediction lỗi: ${createRes.status}`);

    let prediction = await createRes.json();
    const timeoutMs = Number(process.env.REPLICATE_TRYON_TIMEOUT_MS) || 120000;
    const startedAt = Date.now();
    while (prediction.status && !['succeeded', 'failed', 'canceled'].includes(prediction.status)) {
        if (Date.now() - startedAt > timeoutMs) throw new Error('Replicate xử lý quá lâu.');
        await new Promise(resolve => setTimeout(resolve, 2500));
        const pollRes = await fetch(prediction.urls.get, {
            headers: { Authorization: `Token ${process.env.REPLICATE_API_TOKEN}` }
        });
        if (!pollRes.ok) throw new Error(`Replicate poll lỗi: ${pollRes.status}`);
        prediction = await pollRes.json();
    }
    if (prediction.status !== 'succeeded') throw new Error(prediction.error || 'Replicate chưa tạo được ảnh.');

    const imageUrl = extractOutputUrl(prediction);
    if (!imageUrl) throw new Error('Replicate không trả về URL ảnh.');
    return {
        provider: 'replicate',
        resultImageUrl: imageUrl,
        note: 'Ảnh thử đồ được tạo bằng Replicate AI.'
    };
}

function inferFalClothType(category = '') {
    const normalized = normalizeCategory(category);
    if (['bottoms', 'quan'].includes(normalized)) return 'lower';
    if (['dresses', 'vay'].includes(normalized)) return 'overall';
    return 'upper';
}

function inferLightXSegmentation(category = '') {
    const normalized = normalizeCategory(category);
    if (['bottoms', 'quan'].includes(normalized)) return 1;
    if (['dresses', 'vay'].includes(normalized)) return 2;
    return 0;
}

function isLowerBodyCategory(category = '') {
    return ['bottoms', 'quan'].includes(normalizeCategory(category));
}

function isFullBodyCategory(category = '') {
    return ['dresses', 'vay'].includes(normalizeCategory(category));
}

function providerSupportsGarment(provider, garment) {
    const normalizedProvider = String(provider || '').toLowerCase();
    const needsLowerOrFullBody = isLowerBodyCategory(garment?.category) || isFullBodyCategory(garment?.category);

    if (needsLowerOrFullBody && ['huggingface', 'hf-catvton', 'catvton'].includes(normalizedProvider)) {
        return false;
    }

    return true;
}

async function uploadLightXImage(filePath) {
    const apiKey = process.env.LIGHTX_API_KEY;
    if (!apiKey) throw new Error('LightX chưa được cấu hình API key.');

    const buffer = await imageToLightXJpegBuffer(filePath);
    if (buffer.length > 5242880) {
        throw new Error('Ảnh sau khi nén vẫn vượt quá giới hạn 5MB của LightX.');
    }

    const uploadRes = await fetch('https://api.lightxeditor.com/external/api/v2/uploadImageUrl', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey
        },
        body: JSON.stringify({
            uploadType: 'imageUrl',
            size: buffer.length,
            contentType: 'image/jpeg'
        })
    });

    const payload = await uploadRes.json().catch(() => ({}));
    const uploadImage = payload.body?.uploadImage || payload.uploadImage;
    const imageUrl = payload.body?.imageUrl || payload.imageUrl;
    if (!uploadRes.ok || !uploadImage || !imageUrl) {
        throw new Error(payload.message || payload.error || `LightX tạo upload URL lỗi: ${uploadRes.status}`);
    }

    const putRes = await fetch(uploadImage, {
        method: 'PUT',
        headers: {
            'Content-Type': 'image/jpeg',
            'Content-Length': String(buffer.length)
        },
        body: buffer
    });

    if (!putRes.ok) {
        throw new Error(`LightX upload ảnh lỗi: ${putRes.status}`);
    }

    return imageUrl;
}

async function callLightXTryOn({ personImagePath, garmentImagePath, garment }) {
    const apiKey = process.env.LIGHTX_API_KEY;
    if (!apiKey) throw new Error('LightX chưa được cấu hình API key.');

    const [personUrl, outfitUrl] = await Promise.all([
        uploadLightXImage(personImagePath),
        uploadLightXImage(garmentImagePath)
    ]);

    const createRes = await fetch('https://api.lightxeditor.com/external/api/v2/aivirtualtryon', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey
        },
        body: JSON.stringify({
            imageUrl: personUrl,
            outfitImageUrl: outfitUrl,
            segmentationType: inferLightXSegmentation(garment?.category)
        })
    });

    const created = await createRes.json().catch(() => ({}));
    const orderId = created.body?.orderId || created.orderId || created.body?.order_id || created.order_id;
    if (!createRes.ok || !orderId) {
        throw new Error(created.message || created.error || `LightX tạo order lỗi: ${createRes.status}`);
    }

    const pollMs = Number(process.env.LIGHTX_POLL_MS) || 3000;
    const timeoutMs = Number(process.env.LIGHTX_TIMEOUT_MS) || Math.max((Number(created.body?.avgResponseTimeInSec) || 80) * 1000 + 30000, 120000);
    const startedAt = Date.now();
    let statusPayload = created;

    while (Date.now() - startedAt < timeoutMs) {
        await new Promise(resolve => setTimeout(resolve, pollMs));
        const statusRes = await fetch('https://api.lightxeditor.com/external/api/v2/order-status', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey
            },
            body: JSON.stringify({ orderId })
        });

        statusPayload = await statusRes.json().catch(() => ({}));
        if (!statusRes.ok) {
            throw new Error(statusPayload.message || statusPayload.error || `LightX kiểm tra order lỗi: ${statusRes.status}`);
        }

        const body = statusPayload.body || statusPayload;
        const status = String(body.status || statusPayload.status || '').toLowerCase();
        const output = body.output || body.outputUrl || body.imageUrl || extractOutputUrl(statusPayload);
        if ((status === 'active' || status === 'completed' || status === 'success') && output) {
            return {
                provider: 'lightx',
                resultImageUrl: Array.isArray(output) ? output[0] : output,
                note: 'Ảnh thử đồ được tạo bằng LightX AI.'
            };
        }
        if (status === 'failed' || status === 'error') {
            throw new Error(body.message || body.error || 'LightX chưa tạo được ảnh.');
        }
    }

    throw new Error(statusPayload.body?.message || statusPayload.message || 'LightX xử lý quá lâu hoặc chưa trả kết quả.');
}

async function callFalTryOn({ personImagePath, garmentImagePath, prompt, garment }) {
    if (!process.env.FAL_KEY || !process.env.FAL_TRYON_ENDPOINT) {
        throw new Error('FAL chưa được cấu hình key hoặc endpoint.');
    }

    const endpoint = process.env.FAL_TRYON_ENDPOINT.replace(/^\/+|\/+$/g, '');
    const personField = process.env.FAL_TRYON_PERSON_FIELD || 'model_image';
    const garmentField = process.env.FAL_TRYON_GARMENT_FIELD || 'garment_image';
    const promptField = process.env.FAL_TRYON_PROMPT_FIELD || 'garment_des';
    const extraInput = parseJsonEnv('FAL_TRYON_EXTRA_JSON');
    const input = {
        ...extraInput,
        [personField]: await imageToDataUrl(personImagePath),
        [garmentField]: await imageToDataUrl(garmentImagePath)
    };
    if (process.env.FAL_TRYON_CLOTH_TYPE_FIELD) {
        input[process.env.FAL_TRYON_CLOTH_TYPE_FIELD] = inferFalClothType(garment?.category);
    }
    if (promptField) input[promptField] = prompt || 'Virtual try-on outfit';

    const createRes = await fetch(`https://queue.fal.run/${endpoint}`, {
        method: 'POST',
        headers: {
            Authorization: `Key ${process.env.FAL_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(input)
    });
    if (!createRes.ok) throw new Error(`FAL tạo request lỗi: ${createRes.status}`);

    const created = await createRes.json();
    const requestId = created.request_id || created.requestId;
    if (!requestId) {
        const directImage = extractOutputUrl(created);
        if (directImage) return { provider: 'fal', resultImageUrl: directImage, note: 'Ảnh thử đồ được tạo bằng AI.' };
        throw new Error('FAL không trả về request id.');
    }

    const timeoutMs = Number(process.env.FAL_TRYON_TIMEOUT_MS) || 120000;
    const startedAt = Date.now();
    while (Date.now() - startedAt < timeoutMs) {
        await new Promise(resolve => setTimeout(resolve, 2500));
        const statusRes = await fetch(`https://queue.fal.run/${endpoint}/requests/${requestId}/status`, {
            headers: { Authorization: `Key ${process.env.FAL_KEY}` }
        });
        if (!statusRes.ok) throw new Error(`FAL status lỗi: ${statusRes.status}`);
        const status = await statusRes.json();
        if (['COMPLETED', 'completed'].includes(status.status)) break;
        if (['FAILED', 'failed', 'CANCELLED', 'canceled'].includes(status.status)) {
            throw new Error(status.error || 'FAL chưa tạo được ảnh.');
        }
    }

    const resultRes = await fetch(`https://queue.fal.run/${endpoint}/requests/${requestId}`, {
        headers: { Authorization: `Key ${process.env.FAL_KEY}` }
    });
    if (!resultRes.ok) throw new Error(`FAL lấy kết quả lỗi: ${resultRes.status}`);
    const result = await resultRes.json();
    const imageUrl = extractOutputUrl(result);
    if (!imageUrl) throw new Error('FAL không trả về URL ảnh.');
    return {
        provider: 'fal',
        resultImageUrl: imageUrl,
        note: 'Ảnh thử đồ được tạo bằng AI.'
    };
}

function getProviderChain() {
    const configured = process.env.TRYON_PROVIDER_CHAIN || process.env.TRYON_PROVIDER || 'huggingface';
    return configured
        .split(',')
        .map(provider => provider.trim().toLowerCase())
        .filter(Boolean);
}

function isProviderConfigured(provider) {
    if (provider === 'mirrago') return Boolean(process.env.MIRRAGO_CLIENT_ID && process.env.MIRRAGO_CLIENT_SECRET);
    if (provider === 'lightx') return Boolean(process.env.LIGHTX_API_KEY);
    if (provider === 'gemini') return getGeminiKeys().length > 0;
    if (provider === 'replicate') return Boolean(process.env.REPLICATE_API_TOKEN && process.env.REPLICATE_TRYON_VERSION);
    if (provider === 'fal') return Boolean(process.env.FAL_KEY && process.env.FAL_TRYON_ENDPOINT);
    return true;
}

async function generateTryOn({ personImageUrl, garmentImageUrl, prompt, garment }) {
    const personImagePath = await resolveImagePath(personImageUrl, 'person-result');
    const garmentImagePath = await resolveImagePath(garmentImageUrl, 'garment');

    if (!personImagePath || !garmentImagePath || !fs.existsSync(personImagePath) || !fs.existsSync(garmentImagePath)) {
        throw new Error('Không tìm thấy ảnh người hoặc ảnh quần áo.');
    }

    const errors = [];
    const providers = {
        mirrago: callMirragoTryOn,
        lightx: callLightXTryOn,
        gemini: callGeminiImageTryOn,
        huggingface: callHuggingFaceTryOn,
        'hf-catvton': callHfCatvtonTryOn,
        catvton: callHfCatvtonTryOn,
        replicate: callReplicateTryOn,
        fal: callFalTryOn
    };

    for (const provider of getProviderChain()) {
        if (provider === 'mock') break;
        const run = providers[provider];
        if (!run || !isProviderConfigured(provider)) continue;
        if (!providerSupportsGarment(provider, garment)) {
            errors.push(`${provider}: bỏ qua vì provider này không xử lý ổn vùng ${garment?.category || 'đã chọn'}`);
            continue;
        }
        try {
            return await run({ personImagePath, garmentImagePath, prompt, garment });
        } catch (error) {
            console.error(`Try-on provider ${provider} failed:`, error.message);
            errors.push(`${provider}: ${error.message}`);
        }
    }

    return {
        provider: 'mock',
        resultImageUrl: personImageUrl,
        note: `Chế độ demo: chưa provider AI thật nào tạo được ảnh. ${errors.slice(0, 3).join(' | ')}`
    };
}

async function generateTryOnChain({ personImageUrl, garments = [], prompt }) {
    let currentPersonUrl = personImageUrl;
    const steps = [];

    for (let index = 0; index < garments.length; index += 1) {
        const garment = garments[index];
        const stepPrompt = [
            prompt,
            `Lượt ${index + 1}: thử ${garment.category || 'món đồ'} ${garment.style || ''} ${garment.color_family || ''}.`,
            index === 0 ? 'Ưu tiên giữ nguyên mặt, dáng người và ánh sáng.' : 'Giữ nguyên kết quả lượt trước, chỉ cập nhật vùng trang phục còn lại.'
        ].filter(Boolean).join(' ');

        const generated = await generateTryOn({
            personImageUrl: currentPersonUrl,
            garmentImageUrl: garment.image_url,
            prompt: stepPrompt,
            garment
        });

        steps.push({
            provider: generated.provider,
            resultImageUrl: generated.resultImageUrl,
            category: garment.category,
            note: generated.note
        });

        currentPersonUrl = generated.resultImageUrl || currentPersonUrl;
        if (generated.provider === 'mock') break;
    }

    const providers = steps.map(step => step.provider).filter(Boolean).join(' → ');
    const mockStep = steps.find(step => step.provider === 'mock');
    return {
        provider: garments.length > 1 ? `chain:${providers || 'mock'}` : (steps[0]?.provider || 'mock'),
        resultImageUrl: currentPersonUrl,
        note: mockStep?.note || (garments.length > 1
            ? `Đã thử outfit theo chuỗi ${garments.length} lượt: món trên trước, quần sau. Provider: ${providers || 'demo'}.`
            : (steps[0]?.note || (steps[0]?.provider === 'mock' ? 'Chế độ demo: provider AI thật chưa tạo được ảnh.' : 'Ảnh thử đồ được tạo bằng AI.'))),
        steps
    };
}

module.exports = {
    generateTryOn,
    generateTryOnChain
};
