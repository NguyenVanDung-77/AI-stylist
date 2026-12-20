// Chuyển đổi HEX sang RGB
const hexToRgb = (hex) => {
    let c;
    if(/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)){
        c= hex.substring(1).split('');
        if(c.length== 3){
            c= [c[0], c[0], c[1], c[1], c[2], c[2]];
        }
        c= '0x'+c.join('');
        return [(c>>16)&255, (c>>8)&255, c&255];
    }
    return [255,255,255];
};

// Chuyển đổi RGB sang HSL (Hue, Saturation, Lightness)
const rgbToHsl = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    let max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if(max == min){
        h = s = 0; // achromatic
    }else{
        let d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch(max){
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    return [h * 360, s * 100, l * 100];
};

// Tính toán điểm hài hòa giữa 2 màu (Trả về từ 0 - 100)
const calculateColorHarmonyScore = (hex1, hex2) => {
    if (!hex1 || !hex2) return 50; // Default score nếu thiếu màu

    const [h1, s1, l1] = rgbToHsl(...hexToRgb(hex1));
    const [h2, s2, l2] = rgbToHsl(...hexToRgb(hex2));

    // Tính khoảng cách góc giữa 2 màu trên bánh xe màu (Color Wheel)
    let hueDiff = Math.abs(h1 - h2);
    if (hueDiff > 180) {
        hueDiff = 360 - hueDiff;
    }

    let score = 0;

    // 1. Monochromatic (Cùng màu, khác độ sáng)
    if (hueDiff < 15) {
        score = 80;
    } 
    // 2. Analogous (Tương đồng - Cạnh nhau trên bánh xe màu)
    else if (hueDiff >= 15 && hueDiff <= 45) {
        score = 90;
    }
    // 3. Complementary (Bổ túc - Đối diện nhau)
    else if (hueDiff >= 150 && hueDiff <= 180) {
        score = 100;
    } 
    // 4. Các góc khác thường khó phối màu hơn
    else {
        score = 40;
    }

    // Nếu một trong 2 màu là màu trung tính (Neutral: Đen, Trắng, Xám - Saturation thấp)
    // thì nó hợp với mọi màu khác
    if (s1 < 15 || l1 < 15 || l1 > 85 || s2 < 15 || l2 < 15 || l2 > 85) {
        score = Math.max(score, 95); // Màu trung tính luôn an toàn
    }

    return score;
};

module.exports = {
    hexToRgb,
    rgbToHsl,
    calculateColorHarmonyScore
};
