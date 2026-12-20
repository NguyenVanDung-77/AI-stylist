const timezone = 7;

const stems = [
    { code: 'Giap', label: 'Giáp' },
    { code: 'At', label: 'Ất' },
    { code: 'Binh', label: 'Bính' },
    { code: 'Dinh', label: 'Đinh' },
    { code: 'Mau', label: 'Mậu' },
    { code: 'Ky', label: 'Kỷ' },
    { code: 'Canh', label: 'Canh' },
    { code: 'Tan', label: 'Tân' },
    { code: 'Nham', label: 'Nhâm' },
    { code: 'Quy', label: 'Quý' }
];

const branches = [
    { code: 'Ty', label: 'Tý' },
    { code: 'Suu', label: 'Sửu' },
    { code: 'Dan', label: 'Dần' },
    { code: 'Mao', label: 'Mão' },
    { code: 'Thin', label: 'Thìn' },
    { code: 'Ty2', label: 'Tỵ' },
    { code: 'Ngo', label: 'Ngọ' },
    { code: 'Mui', label: 'Mùi' },
    { code: 'Than', label: 'Thân' },
    { code: 'Dau', label: 'Dậu' },
    { code: 'Tuat', label: 'Tuất' },
    { code: 'Hoi', label: 'Hợi' }
];

const napAmCycle = [
    ['Hải Trung Kim', 'Kim'], ['Hải Trung Kim', 'Kim'],
    ['Lư Trung Hỏa', 'Hỏa'], ['Lư Trung Hỏa', 'Hỏa'],
    ['Đại Lâm Mộc', 'Mộc'], ['Đại Lâm Mộc', 'Mộc'],
    ['Lộ Bàng Thổ', 'Thổ'], ['Lộ Bàng Thổ', 'Thổ'],
    ['Kiếm Phong Kim', 'Kim'], ['Kiếm Phong Kim', 'Kim'],
    ['Sơn Đầu Hỏa', 'Hỏa'], ['Sơn Đầu Hỏa', 'Hỏa'],
    ['Giản Hạ Thủy', 'Thủy'], ['Giản Hạ Thủy', 'Thủy'],
    ['Thành Đầu Thổ', 'Thổ'], ['Thành Đầu Thổ', 'Thổ'],
    ['Bạch Lạp Kim', 'Kim'], ['Bạch Lạp Kim', 'Kim'],
    ['Dương Liễu Mộc', 'Mộc'], ['Dương Liễu Mộc', 'Mộc'],
    ['Tuyền Trung Thủy', 'Thủy'], ['Tuyền Trung Thủy', 'Thủy'],
    ['Ốc Thượng Thổ', 'Thổ'], ['Ốc Thượng Thổ', 'Thổ'],
    ['Tích Lịch Hỏa', 'Hỏa'], ['Tích Lịch Hỏa', 'Hỏa'],
    ['Tùng Bách Mộc', 'Mộc'], ['Tùng Bách Mộc', 'Mộc'],
    ['Trường Lưu Thủy', 'Thủy'], ['Trường Lưu Thủy', 'Thủy'],
    ['Sa Trung Kim', 'Kim'], ['Sa Trung Kim', 'Kim'],
    ['Sơn Hạ Hỏa', 'Hỏa'], ['Sơn Hạ Hỏa', 'Hỏa'],
    ['Bình Địa Mộc', 'Mộc'], ['Bình Địa Mộc', 'Mộc'],
    ['Bích Thượng Thổ', 'Thổ'], ['Bích Thượng Thổ', 'Thổ'],
    ['Kim Bạch Kim', 'Kim'], ['Kim Bạch Kim', 'Kim'],
    ['Phú Đăng Hỏa', 'Hỏa'], ['Phú Đăng Hỏa', 'Hỏa'],
    ['Thiên Hà Thủy', 'Thủy'], ['Thiên Hà Thủy', 'Thủy'],
    ['Đại Trạch Thổ', 'Thổ'], ['Đại Trạch Thổ', 'Thổ'],
    ['Thoa Xuyến Kim', 'Kim'], ['Thoa Xuyến Kim', 'Kim'],
    ['Tang Đố Mộc', 'Mộc'], ['Tang Đố Mộc', 'Mộc'],
    ['Đại Khê Thủy', 'Thủy'], ['Đại Khê Thủy', 'Thủy'],
    ['Sa Trung Thổ', 'Thổ'], ['Sa Trung Thổ', 'Thổ'],
    ['Thiên Thượng Hỏa', 'Hỏa'], ['Thiên Thượng Hỏa', 'Hỏa'],
    ['Thạch Lựu Mộc', 'Mộc'], ['Thạch Lựu Mộc', 'Mộc'],
    ['Đại Hải Thủy', 'Thủy'], ['Đại Hải Thủy', 'Thủy']
];

const dayElementByStem = {
    Giap: 'Mộc',
    At: 'Mộc',
    Binh: 'Hỏa',
    Dinh: 'Hỏa',
    Mau: 'Thổ',
    Ky: 'Thổ',
    Canh: 'Kim',
    Tan: 'Kim',
    Nham: 'Thủy',
    Quy: 'Thủy'
};

const elementProfiles = {
    Kim: {
        colors: ['trắng', 'xám', 'ghi', 'bạc', 'vàng nhạt'],
        colorFamilies: ['Trung tinh', 'Sang mau', 'Pastel'],
        avoidFamilies: ['Noi bat']
    },
    Mộc: {
        colors: ['xanh lá', 'xanh rêu', 'xanh dương', 'đen'],
        colorFamilies: ['Sang mau', 'Toi mau', 'Trung tinh'],
        avoidFamilies: []
    },
    Thủy: {
        colors: ['đen', 'xanh dương', 'xanh biển', 'trắng', 'bạc'],
        colorFamilies: ['Toi mau', 'Sang mau', 'Trung tinh'],
        avoidFamilies: ['Noi bat']
    },
    Hỏa: {
        colors: ['đỏ', 'hồng', 'tím', 'cam', 'xanh lá'],
        colorFamilies: ['Noi bat', 'Sang mau', 'Pastel'],
        avoidFamilies: ['Toi mau']
    },
    Thổ: {
        colors: ['vàng đất', 'nâu', 'be', 'kem', 'đỏ nhạt'],
        colorFamilies: ['Trung tinh', 'Pastel', 'Noi bat'],
        avoidFamilies: ['Sang mau']
    }
};

const goalBoosts = {
    can_bang: [],
    tu_tin: ['Noi bat'],
    tai_loc: ['Trung tinh', 'Pastel'],
    tinh_cam: ['Pastel', 'Noi bat'],
    may_man: ['Sang mau', 'Noi bat']
};
function jdFromDate(dd, mm, yy) {
    const a = Math.floor((14 - mm) / 12);
    const y = yy + 4800 - a;
    const m = mm + 12 * a - 3;
    let jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
    if (jd < 2299161) {
        jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
    }
    return jd;
}

function newMoon(k) {
    const t = k / 1236.85;
    const t2 = t * t;
    const t3 = t2 * t;
    const dr = Math.PI / 180;
    let jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * t2 - 0.000000155 * t3;
    jd1 += 0.00033 * Math.sin((166.56 + 132.87 * t - 0.009173 * t2) * dr);
    const m = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3;
    const mpr = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3;
    const f = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3;
    let c1 = (0.1734 - 0.000393 * t) * Math.sin(m * dr) + 0.0021 * Math.sin(2 * dr * m);
    c1 -= 0.4068 * Math.sin(mpr * dr) + 0.0161 * Math.sin(2 * dr * mpr);
    c1 -= 0.0004 * Math.sin(3 * dr * mpr);
    c1 += 0.0104 * Math.sin(2 * dr * f) - 0.0051 * Math.sin((m + mpr) * dr);
    c1 -= 0.0074 * Math.sin((m - mpr) * dr) + 0.0004 * Math.sin((2 * f + m) * dr);
    c1 -= 0.0004 * Math.sin((2 * f - m) * dr) - 0.0006 * Math.sin((2 * f + mpr) * dr);
    c1 += 0.0010 * Math.sin((2 * f - mpr) * dr) + 0.0005 * Math.sin((2 * mpr + m) * dr);
    const deltaT = t < -11
        ? 0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t * t3
        : -0.000278 + 0.000265 * t + 0.000262 * t2;
    return jd1 + c1 - deltaT;
}

function sunLongitude(jdn) {
    const t = (jdn - 2451545.0) / 36525;
    const t2 = t * t;
    const dr = Math.PI / 180;
    const m = 357.52910 + 35999.05030 * t - 0.0001559 * t2 - 0.00000048 * t * t2;
    const l0 = 280.46645 + 36000.76983 * t + 0.0003032 * t2;
    let dl = (1.914600 - 0.004817 * t - 0.000014 * t2) * Math.sin(dr * m);
    dl += (0.019993 - 0.000101 * t) * Math.sin(2 * dr * m) + 0.000290 * Math.sin(3 * dr * m);
    let l = l0 + dl;
    l *= dr;
    l -= Math.PI * 2 * Math.floor(l / (Math.PI * 2));
    return l;
}

function getNewMoonDay(k) {
    return Math.floor(newMoon(k) + 0.5 + timezone / 24);
}

function getSunLongitude(dayNumber) {
    return Math.floor((sunLongitude(dayNumber - 0.5 - timezone / 24) / Math.PI) * 6);
}

function getLunarMonth11(year) {
    const off = jdFromDate(31, 12, year) - 2415021;
    const k = Math.floor(off / 29.530588853);
    let nm = getNewMoonDay(k);
    const sunLong = getSunLongitude(nm);
    if (sunLong >= 9) nm = getNewMoonDay(k - 1);
    return nm;
}

function getLeapMonthOffset(a11) {
    const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last = 0;
    let i = 1;
    let arc = getSunLongitude(getNewMoonDay(k + i));
    do {
        last = arc;
        i += 1;
        arc = getSunLongitude(getNewMoonDay(k + i));
    } while (arc !== last && i < 14);
    return i - 1;
}

function convertSolarToLunar(date) {
    const dd = date.getDate();
    const mm = date.getMonth() + 1;
    const yy = date.getFullYear();
    const dayNumber = jdFromDate(dd, mm, yy);
    const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
    let monthStart = getNewMoonDay(k + 1);
    if (monthStart > dayNumber) monthStart = getNewMoonDay(k);

    let a11 = getLunarMonth11(yy);
    let b11 = a11;
    let lunarYear;
    if (a11 >= monthStart) {
        lunarYear = yy;
        a11 = getLunarMonth11(yy - 1);
    } else {
        lunarYear = yy + 1;
        b11 = getLunarMonth11(yy + 1);
    }

    const lunarDay = dayNumber - monthStart + 1;
    const diff = Math.floor((monthStart - a11) / 29);
    let lunarLeap = false;
    let lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
        const leapMonthDiff = getLeapMonthOffset(a11);
        if (diff >= leapMonthDiff) {
            lunarMonth = diff + 10;
            if (diff === leapMonthDiff) lunarLeap = true;
        }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;

    return { day: lunarDay, month: lunarMonth, year: lunarYear, isLeap: lunarLeap };
}

function getStemBranchFromYear(year) {
    const stem = stems[(year + 6) % 10];
    const branch = branches[(year + 8) % 12];
    const cycleIndex = ((year - 1984) % 60 + 60) % 60;
    const [napAm, element] = napAmCycle[cycleIndex];
    return {
        stem: stem.code,
        branch: branch.code,
        label: `${stem.label} ${branch.label}`,
        napAm,
        element
    };
}

function getStemBranchFromDate(date) {
    const jd = jdFromDate(date.getDate(), date.getMonth() + 1, date.getFullYear());
    const stem = stems[(jd + 9) % 10];
    const branch = branches[(jd + 1) % 12];
    const element = dayElementByStem[stem.code] || 'Thổ';
    return {
        stem: stem.code,
        branch: branch.code,
        label: `${stem.label} ${branch.label}`,
        element
    };
}

function parseDateInput(value) {
    if (!value) return new Date();
    const date = new Date(`${value}T12:00:00+07:00`);
    return Number.isNaN(date.getTime()) ? new Date() : date;
}

function normalizeText(value = '') {
    return String(value)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function unique(values) {
    return [...new Set(values.filter(Boolean))];
}

function buildColorGuidance(birthElement, dayElement, goal = 'can_bang') {
    const birthProfile = elementProfiles[birthElement] || elementProfiles.Thổ;
    const dayProfile = elementProfiles[dayElement] || elementProfiles.Thổ;
    const boostedFamilies = goalBoosts[goal] || [];
    return {
        colors: unique([...birthProfile.colors, ...dayProfile.colors]).slice(0, 8),
        colorFamilies: unique([...birthProfile.colorFamilies, ...dayProfile.colorFamilies, ...boostedFamilies]),
        avoidFamilies: unique([...birthProfile.avoidFamilies, ...dayProfile.avoidFamilies])
    };
}

function buildFengShuiContext({ user, wearDate, goal = 'can_bang', enabled = false }) {
    const birthYear = Number(user?.birthYear);
    if (!enabled || !Number.isInteger(birthYear)) {
        return { enabled: false };
    }

    const date = parseDateInput(wearDate);
    const lunarDate = convertSolarToLunar(date);
    const birthYearCanChi = getStemBranchFromYear(birthYear);
    const dayCanChi = getStemBranchFromDate(date);
    const guidance = buildColorGuidance(birthYearCanChi.element, dayCanChi.element, goal);

    return {
        enabled: true,
        goal,
        wearDate: date.toISOString().slice(0, 10),
        birthYear,
        birthDate: user?.birthDate ? new Date(user.birthDate).toISOString().slice(0, 10) : '',
        birthYearCanChi,
        lunarDate,
        dayCanChi,
        recommendedColorFamilies: guidance.colorFamilies,
        avoidColorFamilies: guidance.avoidFamilies,
        recommendedColors: guidance.colors,
        summary: `Mệnh ${birthYearCanChi.element} (${birthYearCanChi.napAm}), năm ${birthYearCanChi.label}; ngày ${dayCanChi.label}, hành ${dayCanChi.element}. Ưu tiên ${guidance.colors.slice(0, 4).join(', ')}.`
    };
}

function scoreFengShuiItem(item, context) {
    if (!context?.enabled || !item) return 75;
    let score = 72;
    const text = [
        item.color_family,
        item.pattern,
        item.description,
        item.ai_description,
        item.originalName,
        ...(Array.isArray(item.detected_tags) ? item.detected_tags : [])
    ].filter(Boolean).map(normalizeText).join(' ');
    const hasRecommendedColor = (context.recommendedColors || []).some(color => text.includes(normalizeText(color)));

    if (hasRecommendedColor) score += 22;
    else if (context.recommendedColorFamilies?.includes(item.color_family)) score += 6;
    if (context.avoidColorFamilies?.includes(item.color_family)) score -= 10;
    if (item.color_family === 'Trung tinh') score += 4;
    return Math.min(100, Math.max(40, score));
}

function scoreFengShuiOutfit(top, bottom, shoes, context) {
    if (!context?.enabled) return 75;
    const items = [top, bottom, shoes].filter(Boolean);
    if (!items.length) return 75;
    return Math.round(items.reduce((sum, item) => sum + scoreFengShuiItem(item, context), 0) / items.length);
}

module.exports = {
    buildFengShuiContext,
    scoreFengShuiOutfit
};
