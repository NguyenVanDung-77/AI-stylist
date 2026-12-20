const sharp = require('sharp');

const HASH_WIDTH = 9;
const HASH_HEIGHT = 8;
const HASH_BITS = HASH_WIDTH - 1;

/**
 * Creates a compact difference hash (dHash) from an image stored locally.
 * The hash describes the image's visual structure rather than its file name,
 * bytes or metadata, so it remains useful after a resize/re-encode.
 */
async function createImageHash(input) {
    const { data, info } = await sharp(input, { limitInputPixels: 25_000_000 })
        .rotate()
        .flatten({ background: '#ffffff' })
        .resize(HASH_WIDTH, HASH_HEIGHT, { fit: 'fill' })
        .grayscale()
        .raw()
        .toBuffer({ resolveWithObject: true });

    if (info.channels !== 1 || data.length !== HASH_WIDTH * HASH_HEIGHT) {
        throw new Error('Không thể chuẩn hoá ảnh để tạo visual hash');
    }

    let bits = '';
    for (let y = 0; y < HASH_HEIGHT; y += 1) {
        for (let x = 0; x < HASH_BITS; x += 1) {
            const current = data[y * HASH_WIDTH + x];
            const next = data[y * HASH_WIDTH + x + 1];
            bits += current > next ? '1' : '0';
        }
    }

    return BigInt(`0b${bits}`).toString(16).padStart(16, '0');
}

function isValidImageHash(value) {
    return typeof value === 'string' && /^[a-f0-9]{16}$/i.test(value);
}

function hammingDistance(left, right) {
    if (!isValidImageHash(left) || !isValidImageHash(right)) return null;

    let diff = BigInt(`0x${left}`) ^ BigInt(`0x${right}`);
    let distance = 0;
    while (diff) {
        distance += Number(diff & 1n);
        diff >>= 1n;
    }
    return distance;
}

function similarityPercent(distance) {
    if (!Number.isInteger(distance) || distance < 0 || distance > 64) return null;
    return Math.round(((64 - distance) / 64) * 100);
}

module.exports = {
    createImageHash,
    hammingDistance,
    similarityPercent,
    isValidImageHash
};
