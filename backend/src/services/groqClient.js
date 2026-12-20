const Groq = require('groq-sdk');

let cursor = 0;
const groqTimeoutMs = Number(process.env.GROQ_TIMEOUT_MS) || 45000;

function getGroqApiKeys() {
    const multiKeys = (process.env.GROQ_API_KEYS || '')
        .split(/[\s,;]+/)
        .map(key => key.trim())
        .filter(Boolean);

    const singleKey = (process.env.GROQ_API_KEY || '').trim();
    const keys = [...multiKeys, singleKey].filter(Boolean);

    return [...new Set(keys)];
}

function isRetryableGroqError(error) {
    const status = error?.status || error?.response?.status;
    const message = String(error?.message || '').toLowerCase();

    return status === 401
        || status === 403
        || status === 408
        || status === 409
        || status === 429
        || status >= 500
        || message.includes('rate limit')
        || message.includes('quota')
        || message.includes('limit');
}

async function withGroqRotation(operation) {
    const keys = getGroqApiKeys();
    if (keys.length === 0) {
        const error = new Error('GROQ_API_KEYS is not configured');
        error.code = 'NO_GROQ_KEYS';
        throw error;
    }

    let lastError;
    const start = cursor % keys.length;

    for (let attempt = 0; attempt < keys.length; attempt += 1) {
        const index = (start + attempt) % keys.length;
        const apiKey = keys[index];
        const groq = new Groq({ apiKey, timeout: groqTimeoutMs });

        try {
            const result = await operation(groq);
            cursor = (index + 1) % keys.length;
            return result;
        } catch (error) {
            lastError = error;
            if (!isRetryableGroqError(error) || attempt === keys.length - 1) {
                break;
            }
        }
    }

    throw lastError;
}

module.exports = {
    getGroqApiKeys,
    withGroqRotation
};
