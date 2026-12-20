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
    spandex: 'Vải co giãn',
    'chua ro': 'Chưa rõ',
    'chưa rõ': 'Chưa rõ'
};

export function displayMaterial(value) {
    const text = String(value || 'Chưa rõ').trim();
    return materialLabels[text.toLowerCase()] || text;
}
