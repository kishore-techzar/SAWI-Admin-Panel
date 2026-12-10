import { useState, useEffect } from 'react';
import { X, Plus, Trash2, Edit2, Check } from 'lucide-react';
import { categoryApi } from '../../api/category.api';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/Button';

const FIELD_TYPES = [
    { value: 'text', label: 'Text Input' },
    { value: 'number', label: 'Number Input' },
    { value: 'select', label: 'Dropdown (Select)' },
    { value: 'radio', label: 'Radio / Toggle' },
    { value: 'boolean', label: 'Yes / No (Boolean)' },
];

const emptyForm = {
    field_name: '',
    label_en: '',
    label_ar: '',
    field_type: 'text',
    is_required: false,
    placeholder_en: '',
    unit: '',
    options: [],
};

export function ManageAttributesDrawer({ isOpen, onClose, category }) {
    const { showToast } = useToast();
    const [attributes, setAttributes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingAttr, setEditingAttr] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [newOptionEn, setNewOptionEn] = useState('');

    useEffect(() => {
        if (isOpen && category?.id) {
            fetchAttributes();
            setIsFormOpen(false);
            setEditingAttr(null);
            setForm(emptyForm);
        }
    }, [isOpen, category?.id]);

    const fetchAttributes = async () => {
        try {
            setLoading(true);
            const res = await categoryApi.getAttributes(category.id);
            setAttributes(res.data || []);
        } catch (err) {
            showToast(err.response?.data?.error?.message || 'Failed to load fields', 'error');
        } finally {
            setLoading(false);
        }
    };

    const openAddForm = () => {
        setEditingAttr(null);
        setForm({ ...emptyForm, display_order: attributes.length + 1 });
        setNewOptionEn('');
        setIsFormOpen(true);
    };

    const openEditForm = (attr) => {
        setEditingAttr(attr);
        setForm({
            field_name: attr.field_name,
            label_en: attr.label_en,
            label_ar: attr.label_ar || '',
            field_type: attr.field_type,
            is_required: Boolean(attr.is_required),
            placeholder_en: attr.placeholder_en || '',
            unit: attr.unit || '',
            options: attr.options || [],
        });
        setNewOptionEn('');
        setIsFormOpen(true);
    };

    const handleAddOption = () => {
        const val = newOptionEn.trim();
        if (!val) return;
        setForm((prev) => ({
            ...prev,
            options: [
                ...prev.options,
                { value_en: val, value_ar: val, display_order: prev.options.length + 1 },
            ],
        }));
        setNewOptionEn('');
    };

    const handleRemoveOption = (idx) => {
        setForm((prev) => ({
            ...prev,
            options: prev.options.filter((_, i) => i !== idx),
        }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.label_en.trim()) {
            return showToast('Field label is required', 'error');
        }

        try {
            setSaving(true);
            const payload = {
                ...form,
                label_en: form.label_en.trim(),
                label_ar: form.label_ar.trim() || undefined,
                placeholder_en: form.placeholder_en.trim() || null,
                unit: form.unit.trim() || null,
                options: ['select', 'radio', 'multiselect'].includes(form.field_type)
                    ? form.options
                    : [],
            };

            if (editingAttr) {
                delete payload.field_name;
                await categoryApi.updateAttribute(category.id, editingAttr.id, payload);
                showToast('Field updated successfully', 'success');
            } else {
                await categoryApi.createAttribute(category.id, payload);
                showToast('Field added successfully', 'success');
            }

            setIsFormOpen(false);
            setEditingAttr(null);
            await fetchAttributes();
        } catch (err) {
            showToast(err.response?.data?.error?.message || 'Failed to save field', 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (attrId) => {
        try {
            await categoryApi.deleteAttribute(category.id, attrId);
            showToast('Field deleted', 'success');
            setAttributes((prev) => prev.filter((a) => a.id !== attrId));
        } catch (err) {
            showToast(err.response?.data?.error?.message || 'Failed to delete field', 'error');
        }
    };

    if (!isOpen) return null;

    const needsOptions = ['select', 'radio', 'multiselect'].includes(form.field_type);

    return (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-[500px] bg-[#0D0C0C] border-l border-white/[0.12] h-full flex flex-col text-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.08]">
                    <div>
                        <h2 className="text-[18px] font-semibold font-['Outfit'] text-white">
                            Form Fields — {category?.name_en || category?.name}
                        </h2>
                        <p className="text-[12px] text-[#8E8E93] font-['Jost'] mt-0.5">
                            Dynamic fields shown in mobile app when posting in this category
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-[8px] bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-stone-300 cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {!isFormOpen ? (
                        <>
                            {/* <div className="flex items-center justify-between">
                                <span className="text-[13px] text-stone-400 font-['Jost']">
                                    {attributes.length} custom {attributes.length === 1 ? 'field' : 'fields'} configured
                                </span>
                                <Button
                                    type="button"
                                    variant="primary"
                                    size="sm"
                                    icon={Plus}
                                    onClick={openAddForm}
                                    className="px-3 h-[34px] text-[12px] rounded-[8px]"
                                >
                                    Add Field
                                </Button>
                            </div> */}

                            <div className="flex items-center justify-between gap-3">
                                <span className="text-[13px] text-stone-400 font-['Jost'] whitespace-nowrap shrink-0">
                                    {attributes.length} custom {attributes.length === 1 ? 'field' : 'fields'} configured
                                </span>

                                <button
                                    type="button"
                                    variant="primary"
                                    size="sm"
                                    onClick={openAddForm}
                                    className="inline-flex items-center justify-center gap-1.5 px-3 h-[34px] text-[12px] font-medium rounded-[8px] shrink-0 whitespace-nowrap"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    Add Field
                                </button>
                            </div>

                            {loading ? (
                                <div className="py-12 text-center text-stone-400 text-[13px]">Loading fields...</div>
                            ) : attributes.length === 0 ? (
                                <div className="py-12 px-4 text-center rounded-[12px] border border-dashed border-white/[0.12] bg-white/[0.02]">
                                    <p className="text-[14px] text-stone-300 font-medium">No custom fields yet</p>
                                    <p className="text-[12px] text-stone-500 mt-1">
                                        Mobile app will show standard fields (Title, Condition, Price, Location, Description).
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {attributes.map((attr) => (
                                        <div
                                            key={attr.id}
                                            className="p-4 rounded-[12px] border border-white/[0.1] bg-white/[0.03] flex items-start justify-between gap-3"
                                        >
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[14px] font-medium text-white font-['Outfit']">
                                                        {attr.label_en}
                                                    </span>
                                                    {attr.is_required && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-300">
                                                            Required
                                                        </span>
                                                    )}
                                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EECF8F]/15 text-[#EECF8F] uppercase">
                                                        {attr.field_type}
                                                    </span>
                                                </div>
                                                <p className="text-[12px] text-stone-400 mt-1 font-mono">
                                                    key: {attr.field_name}
                                                    {attr.placeholder_en ? ` • placeholder: "${attr.placeholder_en}"` : ''}
                                                </p>
                                                {attr.options?.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                                        {attr.options.map((opt, idx) => (
                                                            <span
                                                                key={opt.id || idx}
                                                                className="text-[11px] px-2 py-0.5 rounded bg-white/[0.06] text-stone-300"
                                                            >
                                                                {opt.value_en}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(attr)}
                                                    className="p-2 rounded-[8px] bg-white/[0.06] hover:bg-white/[0.12] text-stone-300 hover:text-white cursor-pointer"
                                                    title="Edit"
                                                >
                                                    <Edit2 className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(attr.id)}
                                                    className="p-2 rounded-[8px] bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    ) : (
                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-[15px] font-medium text-[#EECF8F]">
                                    {editingAttr ? `Edit "${editingAttr.label_en}"` : 'New Dynamic Field'}
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setIsFormOpen(false)}
                                    className="text-[12px] text-stone-400 hover:text-white cursor-pointer"
                                >
                                    Cancel
                                </button>
                            </div>

                            <div>
                                <label className="block text-[12px] text-stone-300 mb-1">Field Label *</label>
                                <input
                                    type="text"
                                    value={form.label_en}
                                    onChange={(e) => setForm({ ...form, label_en: e.target.value })}
                                    placeholder="e.g. Mileage (km)"
                                    className="w-full h-[40px] px-3 rounded-[8px] bg-white/[0.05] border border-white/[0.12] text-[13px] text-white"
                                    required
                                />
                            </div>

                            {editingAttr && (
                                <div>
                                    <label className="block text-[12px] text-stone-300 mb-1">
                                        Label (Arabic) — Auto-generated, edit if needed
                                    </label>
                                    <input
                                        type="text"
                                        value={form.label_ar}
                                        onChange={(e) => setForm({ ...form, label_ar: e.target.value })}
                                        placeholder="Auto-translated"
                                        className="w-full h-[40px] px-3 rounded-[8px] bg-white/[0.05] border border-white/[0.12] text-[13px] text-white"
                                    />
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[12px] text-stone-300 mb-1">Input Type *</label>
                                    <select
                                        value={form.field_type}
                                        onChange={(e) => setForm({ ...form, field_type: e.target.value })}
                                        className="w-full h-[40px] px-3 rounded-[8px] bg-[#181717] border border-white/[0.12] text-[13px] text-white"
                                    >
                                        {FIELD_TYPES.map((t) => (
                                            <option key={t.value} value={t.value}>
                                                {t.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[12px] text-stone-300 mb-1">Placeholder</label>
                                    <input
                                        type="text"
                                        value={form.placeholder_en}
                                        onChange={(e) => setForm({ ...form, placeholder_en: e.target.value })}
                                        placeholder="e.g. Toyota"
                                        className="w-full h-[40px] px-3 rounded-[8px] bg-white/[0.05] border border-white/[0.12] text-[13px] text-white"
                                    />
                                </div>
                            </div>

                            <label className="flex items-center gap-2.5 cursor-pointer pt-1">
                                <input
                                    type="checkbox"
                                    checked={form.is_required}
                                    onChange={(e) => setForm({ ...form, is_required: e.target.checked })}
                                    className="w-4 h-4 accent-[#EECF8F]"
                                />
                                <span className="text-[13px] text-stone-200">Required field when posting</span>
                            </label>

                            {needsOptions && (
                                <div className="pt-2 border-t border-white/[0.08] space-y-2">
                                    <label className="block text-[12px] text-stone-300">Dropdown / Radio Options</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newOptionEn}
                                            onChange={(e) => setNewOptionEn(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleAddOption();
                                                }
                                            }}
                                            placeholder="e.g. 128 GB"
                                            className="flex-1 h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/[0.12] text-[13px] text-white"
                                        />
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            size="sm"
                                            onClick={handleAddOption}
                                            className="h-[36px] px-3"
                                        >
                                            Add
                                        </Button>
                                    </div>
                                    <div className="flex flex-wrap gap-2 pt-1">
                                        {form.options.map((opt, idx) => (
                                            <span
                                                key={idx}
                                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-white/[0.08] text-[12px] text-stone-200"
                                            >
                                                {opt.value_en}
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveOption(idx)}
                                                    className="text-stone-400 hover:text-red-400 cursor-pointer"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="pt-4 flex justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="md"
                                    onClick={() => setIsFormOpen(false)}
                                >
                                    Back
                                </Button>
                                <Button type="submit" variant="primary" size="md" disabled={saving} icon={Check}>
                                    {saving ? 'Saving...' : editingAttr ? 'Update Field' : 'Save Field'}
                                </Button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
