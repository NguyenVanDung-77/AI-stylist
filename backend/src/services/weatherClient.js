let weatherCursor = 0;

function getOpenWeatherKeys() {
    const multiKeys = (process.env.OPENWEATHER_API_KEYS || '')
        .split(/[\s,;]+/)
        .map(key => key.trim())
        .filter(Boolean);
    const singleKey = (process.env.OPENWEATHER_API_KEY || '').trim();
    return [...new Set([...multiKeys, singleKey].filter(Boolean))];
}

function buildDisplayDescription({ description, main, isHot, isWarm, isCool, isRain, isStorm, isCloudy, isNight }) {
    if (isStorm && isHot) return 'nóng, có giông';
    if (isRain && isHot) return 'nóng, có mưa';
    if (isCloudy && isHot) return 'nắng nóng, có mây';
    if (isHot) return 'nắng nóng';
    if (isStorm) return 'mưa giông';
    if (isRain) return 'mưa nhẹ';
    if (isNight && isCool) return 'đêm mát';
    if (isNight) return 'đêm dịu';
    if (isCool) return 'trời mát';
    if (isCloudy && isWarm) return 'ấm, có mây';
    if (isCloudy) return 'nhiều mây';
    return description || main || 'thời tiết hiện tại';
}

function normalizeWeatherPayload(data, requestedCity) {
    const temp = Number(data?.main?.temp);
    const feelsLike = Number(data?.main?.feels_like);
    const weather = data?.weather?.[0] || {};
    const main = String(weather.main || '');
    const description = String(weather.description || '');
    const icon = String(weather.icon || '');
    const conditionCode = Number(weather.id);
    const condition = `${main} ${description}`.toLowerCase();
    const comfortTemp = Number.isFinite(feelsLike) ? feelsLike : temp;
    const isHot = Number.isFinite(comfortTemp) ? comfortTemp >= 30 : false;
    const isWarm = Number.isFinite(comfortTemp) ? comfortTemp >= 26 && comfortTemp < 30 : false;
    const isCool = Number.isFinite(comfortTemp) ? comfortTemp <= 20 : false;
    const isStorm = condition.includes('thunder') || condition.includes('storm') || condition.includes('giông');
    const isRain = condition.includes('rain') || condition.includes('drizzle') || condition.includes('mưa') || isStorm;
    const isCloudy = condition.includes('cloud') || condition.includes('mây') || condition.includes('u ám')
        || (Number.isFinite(conditionCode) && conditionCode >= 801 && conditionCode <= 804);
    const dt = Number(data?.dt);
    const sunrise = Number(data?.sys?.sunrise);
    const sunset = Number(data?.sys?.sunset);
    const isNight = icon.endsWith('n')
        || (Number.isFinite(dt) && Number.isFinite(sunrise) && Number.isFinite(sunset) && (dt < sunrise || dt > sunset));
    const displayDescription = buildDisplayDescription({
        description,
        main,
        isHot,
        isWarm,
        isCool,
        isRain,
        isStorm,
        isCloudy,
        isNight
    });

    return {
        city: data?.name || requestedCity,
        country: data?.sys?.country || '',
        temp,
        feelsLike: comfortTemp,
        humidity: data?.main?.humidity ?? null,
        windSpeed: data?.wind?.speed ?? null,
        main,
        description,
        displayDescription,
        icon,
        conditionCode: Number.isFinite(conditionCode) ? conditionCode : null,
        isHot,
        isWarm,
        isCool,
        isRain,
        isStorm,
        isCloudy,
        isNight,
        fetchedAt: new Date().toISOString()
    };
}

function normalizeForecastItem(item, cityData, requestedCity, targetAt) {
    const base = normalizeWeatherPayload({
        main: item?.main,
        weather: item?.weather,
        wind: item?.wind,
        name: cityData?.name || requestedCity,
        sys: { country: cityData?.country || '' }
    }, requestedCity);

    return {
        ...base,
        forecastAt: item?.dt_txt ? new Date(`${item.dt_txt}Z`).toISOString() : new Date((item?.dt || 0) * 1000).toISOString(),
        targetAt: targetAt ? new Date(targetAt).toISOString() : null,
        isForecast: true
    };
}

async function fetchCurrentWeather(location = 'Quy Nhon,VN') {
    const keys = getOpenWeatherKeys();
    const cleanCity = typeof location === 'string' ? String(location || '').trim() : String(location?.city || '').trim();
    const lat = Number(location?.lat);
    const lon = Number(location?.lon);
    if (keys.length === 0) return null;

    let lastError;
    const start = weatherCursor % keys.length;

    for (let attempt = 0; attempt < keys.length; attempt += 1) {
        const index = (start + attempt) % keys.length;
        const apiKey = keys[index];
        const url = new URL('https://api.openweathermap.org/data/2.5/weather');
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
            url.searchParams.set('lat', String(lat));
            url.searchParams.set('lon', String(lon));
        } else {
            url.searchParams.set('q', cleanCity || 'Quy Nhon,VN');
        }
        url.searchParams.set('appid', apiKey);
        url.searchParams.set('units', 'metric');
        url.searchParams.set('lang', 'vi');

        try {
            const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
            if (!response.ok) {
                lastError = new Error(`OpenWeather ${response.status}`);
                if (response.status === 401 || response.status === 429 || response.status >= 500) continue;
                break;
            }

            const data = await response.json();
            weatherCursor = (index + 1) % keys.length;
            return normalizeWeatherPayload(data, cleanCity || location?.label || 'Quy Nhon,VN');
        } catch (error) {
            lastError = error;
        }
    }

    console.error('OpenWeather error:', lastError?.message);
    return null;
}

async function fetchForecastWeather(location = {}) {
    const keys = getOpenWeatherKeys();
    const cleanCity = typeof location === 'string' ? String(location || '').trim() : String(location?.city || '').trim();
    const lat = Number(location?.lat);
    const lon = Number(location?.lon);
    const targetDate = location?.targetAt ? new Date(location.targetAt) : new Date(Date.now() + 3 * 60 * 60 * 1000);
    if (keys.length === 0) return null;

    let lastError;
    const start = weatherCursor % keys.length;

    for (let attempt = 0; attempt < keys.length; attempt += 1) {
        const index = (start + attempt) % keys.length;
        const apiKey = keys[index];
        const url = new URL('https://api.openweathermap.org/data/2.5/forecast');
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
            url.searchParams.set('lat', String(lat));
            url.searchParams.set('lon', String(lon));
        } else {
            url.searchParams.set('q', cleanCity || 'Quy Nhon,VN');
        }
        url.searchParams.set('appid', apiKey);
        url.searchParams.set('units', 'metric');
        url.searchParams.set('lang', 'vi');

        try {
            const response = await fetch(url, { signal: AbortSignal.timeout(9000) });
            if (!response.ok) {
                lastError = new Error(`OpenWeather forecast ${response.status}`);
                if (response.status === 401 || response.status === 429 || response.status >= 500) continue;
                break;
            }

            const data = await response.json();
            const targetMs = targetDate.getTime();
            const list = Array.isArray(data?.list) ? data.list : [];
            if (list.length === 0) return null;

            const nearest = list
                .map(item => ({
                    item,
                    distance: Math.abs(new Date(`${item.dt_txt}Z`).getTime() - targetMs)
                }))
                .sort((a, b) => a.distance - b.distance)[0]?.item || list[0];

            weatherCursor = (index + 1) % keys.length;
            return normalizeForecastItem(nearest, data.city, cleanCity || location?.label || 'Quy Nhon,VN', targetDate);
        } catch (error) {
            lastError = error;
        }
    }

    console.error('OpenWeather forecast error:', lastError?.message);
    return null;
}

module.exports = {
    fetchCurrentWeather,
    fetchForecastWeather,
    getOpenWeatherKeys
};
