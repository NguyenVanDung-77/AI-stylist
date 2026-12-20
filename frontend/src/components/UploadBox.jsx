import React, { useCallback, useRef, useState } from 'react';
import {
    AlertCircle,
    Camera,
    CheckCircle,
    Heart,
    ImagePlus,
    Loader,
    Save,
    Sparkles,
    UploadCloud,
    WandSparkles,
    X
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { categories, colorFamilies, fits, lengths, occasions, patterns, seasons, styles } from '../i18n/options';
import { displayMaterial } from '../utils/metadataLabels';

const defaultMeta = {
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
    detected_tags: []
};

const maxBatchImages = 3;
const aiVisionTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

function Field({ label, children }) {
    return (
        <label className="block min-w-0">
            <span className="mb-1 block text-[11px] font-black uppercase tracking-wide text-gray-500">{label}</span>
            {children}
        </label>
    );
}

function SelectInput({ label, name, value, options, optionGroup, onChange, option }) {
    return (
        <Field label={label}>
            <select name={name} value={value} onChange={onChange} className="fashion-input h-10 w-full rounded-xl px-3 text-sm font-bold text-gray-800">
                {options.map(item => (
                    <option key={item} value={item}>{optionGroup ? option(optionGroup, item) : item}</option>
                ))}
            </select>
        </Field>
    );
}

export default function UploadBox() {
    const [isDragging, setIsDragging] = useState(false);
    const [entries, setEntries] = useState([]);
    const [busy, setBusy] = useState(false);
    const [batchNotice, setBatchNotice] = useState('');
    const libraryInputRef = useRef(null);
    const cameraInputRef = useRef(null);
    const { token } = useAuth();
    const { t, option } = useI18n();

    const analyzeFile = async (file) => {
        const id = `${Date.now()}-${file.name}-${Math.random().toString(16).slice(2)}`;
        const entry = {
            id,
            file,
            name: file.name,
            preview: URL.createObjectURL(file),
            status: 'analyzing',
            meta: defaultMeta,
            note: 'AI đang đọc ảnh và gợi ý metadata...'
        };

        setEntries(prev => [entry, ...prev]);

        if (!aiVisionTypes.includes(file.type)) {
            setEntries(prev => prev.map(item => item.id === id ? {
                ...item,
                status: 'ready',
                source: 'manual',
                meta: defaultMeta,
                note: 'Định dạng này có thể lưu, nhưng AI chưa hỗ trợ phân tích ổn định. Bạn hãy nhập metadata thủ công.'
            } : item));
            return;
        }

        setBusy(true);

        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/upload/analyze', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            const analysis = response.data.analysis || {};
            const material = displayMaterial(analysis.material);
            setEntries(prev => prev.map(item => item.id === id ? {
                ...item,
                status: 'ready',
                source: analysis.source || response.data.status || 'fallback',
                meta: { ...defaultMeta, ...analysis, material },
                note: analysis.note || 'AI đã điền nháp. Bạn có thể chỉnh lại trước khi lưu.'
            } : item));
        } catch (error) {
            console.error('Analyze failed:', error);
            setEntries(prev => prev.map(item => item.id === id ? {
                ...item,
                status: 'ready',
                source: 'fallback',
                meta: defaultMeta,
                note: 'AI chưa phân tích được ảnh này, bạn có thể nhập thủ công.'
            } : item));
        } finally {
            setBusy(false);
        }
    };

    const handleFiles = async (selectedFiles) => {
        const allImageFiles = selectedFiles.filter(file => file.type.startsWith('image/'));
        const imageFiles = allImageFiles.slice(0, maxBatchImages);

        if (allImageFiles.length > maxBatchImages) {
            setBatchNotice(`Mỗi lượt chỉ phân tích ${maxBatchImages} ảnh để bạn dễ kiểm tra metadata. Tôi đã lấy ${maxBatchImages} ảnh đầu.`);
        } else if (imageFiles.length > 0) {
            setBatchNotice('');
        }

        for (const file of imageFiles) {
            await analyzeFile(file);
        }
    };

    const handleDrag = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(e.type === 'dragenter' || e.type === 'dragover');
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFiles(Array.from(e.dataTransfer.files));
        }
    }, [token]);

    const updateEntryMeta = (id, e) => {
        const { name, value } = e.target;
        setEntries(prev => prev.map(item => item.id === id ? {
            ...item,
            meta: { ...item.meta, [name]: value }
        } : item));
    };

    const removeEntry = (id) => {
        setEntries(prev => {
            const target = prev.find(item => item.id === id);
            if (target?.preview) URL.revokeObjectURL(target.preview);
            return prev.filter(item => item.id !== id);
        });
    };

    const saveEntry = async (entry) => {
        setEntries(prev => prev.map(item => item.id === entry.id ? { ...item, status: 'saving' } : item));

        const formData = new FormData();
        formData.append('images', entry.file);
        Object.entries(entry.meta).forEach(([key, value]) => {
            if (Array.isArray(value)) {
                formData.append(key, value.join(','));
            } else {
                formData.append(key, value);
            }
        });
        formData.append('metadata_source', entry.source === 'groq' ? 'imported' : 'manual');

        try {
            const response = await axios.post('https://site--ai-stylist-backend--2dnl9v6txccw.code.run/api/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            const result = response.data.results?.[0];
            setEntries(prev => prev.map(item => item.id === entry.id ? {
                ...item,
                status: result?.status === 'success' ? 'saved' : 'error',
                error: result?.error
            } : item));
        } catch (error) {
            console.error('Save failed:', error);
            setEntries(prev => prev.map(item => item.id === entry.id ? {
                ...item,
                status: 'error',
                error: 'Không thể lưu món đồ'
            } : item));
        }
    };

    return (
        <div className="fashion-panel mx-auto w-full max-w-5xl rounded-[1.5rem] p-5">
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">
                        <WandSparkles className="h-4 w-4" />
                        Batch tối đa {maxBatchImages} ảnh
                    </div>
                    <h2 className="text-2xl font-black text-gray-950">{t('upload.title')}</h2>
                    <p className="mt-1 text-sm font-semibold text-gray-500">Chọn ảnh, chờ AI phân tích, chỉnh lại dropdown rồi mới lưu vào tủ đồ.</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => libraryInputRef.current?.click()} className="fashion-button inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-black">
                        <ImagePlus className="h-4 w-4" />
                        Thư viện
                    </button>
                    <button onClick={() => cameraInputRef.current?.click()} className="inline-flex items-center gap-2 rounded-2xl bg-gray-950 px-4 py-2.5 text-sm font-black text-white shadow-sm hover:bg-gray-800">
                        <Camera className="h-4 w-4" />
                        Chụp ảnh
                    </button>
                    <input ref={libraryInputRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => { handleFiles(Array.from(e.target.files)); e.target.value = ''; }} />
                    <input ref={cameraInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" capture="environment" className="hidden" onChange={(e) => { handleFiles(Array.from(e.target.files)); e.target.value = ''; }} />
                </div>
            </div>

            <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
                    isDragging ? 'border-pink-400 bg-pink-50/80' : 'border-pink-200/70 bg-white/55 hover:border-pink-300'
                }`}
            >
                <UploadCloud className={`mx-auto mb-3 h-12 w-12 ${isDragging ? 'text-pink-500' : 'text-pink-300'}`} />
                <p className="text-lg font-black text-gray-800">{t('upload.drop')}</p>
                <p className="mt-1 text-sm font-semibold text-gray-500">Tối đa {maxBatchImages} ảnh mỗi lượt. Ảnh chưa được lưu cho tới khi bạn bấm lưu.</p>
                {busy && (
                    <div className="mx-auto mt-4 flex w-fit items-center gap-2 rounded-full bg-gray-950 px-4 py-2 text-sm font-black text-white shadow-lg">
                        <Loader className="h-4 w-4 animate-spin text-pink-300" />
                        Đang phân tích bằng Groq...
                    </div>
                )}
            </div>

            {batchNotice && (
                <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{batchNotice}</span>
                </div>
            )}

            {entries.length > 0 && (
                <div className="mt-5 space-y-4">
                    <div className="flex flex-col gap-2 rounded-2xl bg-gray-950 px-4 py-3 text-white sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs font-black uppercase tracking-wide text-white/50">Hàng duyệt metadata</p>
                            <p className="text-lg font-black">{entries.length} ảnh đang chờ kiểm tra</p>
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs font-black">
                            <span className="rounded-full bg-white/10 px-3 py-1.5">AI điền nháp</span>
                            <span className="rounded-full bg-white/10 px-3 py-1.5">Bạn chỉnh lại</span>
                            <span className="rounded-full bg-white/10 px-3 py-1.5">Lưu từng món</span>
                        </div>
                    </div>
                    {entries.map(entry => (
                        <article key={entry.id} className="overflow-hidden rounded-2xl border border-white/80 bg-white/78 p-3 shadow-sm">
                            <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
                                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-gradient-to-br from-pink-50 via-white to-cyan-50">
                                    <img src={entry.preview} alt={entry.name} className="h-full w-full object-contain p-2" />
                                    <button onClick={() => removeEntry(entry.id)} className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-sm hover:text-red-500">
                                        <X className="h-4 w-4" />
                                    </button>
                                    <div className="absolute bottom-2 left-2 right-2 rounded-xl bg-white/90 px-3 py-2 text-xs font-bold text-gray-600 shadow-sm backdrop-blur">
                                        {entry.status === 'analyzing' && <span className="inline-flex items-center gap-2"><Loader className="h-4 w-4 animate-spin text-pink-500" />Đang phân tích...</span>}
                                        {entry.status === 'ready' && <span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 text-pink-500" />Sẵn sàng kiểm tra</span>}
                                        {entry.status === 'saving' && <span className="inline-flex items-center gap-2"><Loader className="h-4 w-4 animate-spin text-pink-500" />Đang lưu...</span>}
                                        {entry.status === 'saved' && <span className="inline-flex items-center gap-2 text-emerald-600"><CheckCircle className="h-4 w-4" />Đã lưu vào tủ</span>}
                                        {entry.status === 'error' && <span className="inline-flex items-center gap-2 text-red-600"><AlertCircle className="h-4 w-4" />{entry.error || 'Có lỗi'}</span>}
                                    </div>
                                </div>

                                <div className="min-w-0">
                                    <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="min-w-0">
                                            <p className="truncate text-lg font-black text-gray-950">{entry.name}</p>
                                            <p className="text-sm font-semibold text-gray-500">{entry.note}</p>
                                        </div>
                                        <button
                                            onClick={() => saveEntry(entry)}
                                            disabled={entry.status !== 'ready'}
                                            className="fashion-button inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-black disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <Save className="h-4 w-4" />
                                            Lưu món này
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                                        <SelectInput label="Loại đồ" name="category" value={entry.meta.category} options={categories} optionGroup="category" onChange={(e) => updateEntryMeta(entry.id, e)} option={option} />
                                        <SelectInput label="Phong cách" name="style" value={entry.meta.style} options={styles} optionGroup="style" onChange={(e) => updateEntryMeta(entry.id, e)} option={option} />
                                        <SelectInput label="Dịp mặc" name="occasion" value={entry.meta.occasion} options={occasions} optionGroup="occasion" onChange={(e) => updateEntryMeta(entry.id, e)} option={option} />
                                        <SelectInput label="Nhóm màu" name="color_family" value={entry.meta.color_family} options={colorFamilies} optionGroup="colorFamily" onChange={(e) => updateEntryMeta(entry.id, e)} option={option} />
                                        <SelectInput label="Họa tiết" name="pattern" value={entry.meta.pattern} options={patterns} optionGroup="pattern" onChange={(e) => updateEntryMeta(entry.id, e)} option={option} />
                                        <SelectInput label="Mùa" name="season" value={entry.meta.season} options={seasons} optionGroup="season" onChange={(e) => updateEntryMeta(entry.id, e)} option={option} />
                                        <SelectInput label="Form" name="fit" value={entry.meta.fit} options={fits} optionGroup="fit" onChange={(e) => updateEntryMeta(entry.id, e)} option={option} />
                                        <SelectInput label="Độ dài" name="length" value={entry.meta.length} options={lengths} optionGroup="length" onChange={(e) => updateEntryMeta(entry.id, e)} option={option} />
                                        <Field label="Chất liệu">
                                            <input name="material" value={entry.meta.material} onChange={(e) => updateEntryMeta(entry.id, e)} className="fashion-input h-10 w-full rounded-xl px-3 text-sm font-bold text-gray-800" />
                                        </Field>
                                        <Field label="Màu chính">
                                            <input name="hex_color" type="color" value={entry.meta.hex_color} onChange={(e) => updateEntryMeta(entry.id, e)} className="h-10 w-full rounded-xl border border-white bg-white shadow-sm" />
                                        </Field>
                                        <Field label="Độ ấm">
                                            <input name="warmth_level" type="range" min="1" max="5" value={entry.meta.warmth_level} onChange={(e) => updateEntryMeta(entry.id, e)} className="h-10 w-full accent-pink-500" />
                                        </Field>
                                        <div className="flex items-end">
                                            <div className="flex h-10 w-full items-center gap-2 rounded-xl bg-pink-50 px-3 text-sm font-black text-pink-600">
                                                <Heart className="h-4 w-4" />
                                                AI: {Math.round((entry.meta.confidence || 0) * 100)}%
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
