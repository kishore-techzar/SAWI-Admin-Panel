import { useState, useEffect, useRef } from 'react';
import { X, Upload, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Button } from '../../components/Button';
import { categoryApi } from '../../api/category.api';
import { SERVER_BASE_URL } from '../../api/axios';

/**
 * Slide-Over Drawer for Adding/Editing Category matching Figma Spec:
 * - width: 520px
 * - background: rgba(17, 17, 17, 1) (#111111)
 * - border-left: 1px solid rgba(255, 255, 255, 0.16)
 * - top header: height 79px, border-bottom 1px solid rgba(255, 255, 255, 0.16)
 * - input: height 44px, border-radius 10px, border 1px solid rgba(255, 255, 255, 0.16)
 */
export const AddCategoryDrawer = ({ isOpen, onClose, onSave, initialData = null }) => {
  const [categoryName, setCategoryName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Pre-fill existing category name and image when editing
  useEffect(() => {
    if (initialData) {
      setCategoryName(initialData.name_en || initialData.name || '');
      setImageUrl(initialData.image_url || '');
      setImagePreview(initialData.image_url || '');
    } else {
      setCategoryName('');
      setImageUrl('');
      setImagePreview('');
    }
    setErrorMsg('');
  }, [initialData, isOpen]);

  // Handle Image File Selection & Instant WebP Upload
  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Instant local preview
    setImagePreview(URL.createObjectURL(file));
    setUploadingImage(true);

    try {
      const response = await categoryApi.uploadImage(file);
      if (response.data?.image_url) {
        setImageUrl(response.data.image_url);
      }
    } catch (error) {
      console.error('Failed to upload category image:', error);
      setImagePreview(imageUrl || ''); // revert on failure
    } finally {
      setUploadingImage(false);
    }
  };

  // Close on ESC key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!categoryName.trim()) {
      setErrorMsg('Category name is required');
      return;
    }

    if (!imageUrl) {
      setErrorMsg('Image is required. Please upload a category image');
      return;
    }

    setLoading(true);
    try {
      if (onSave) {
        await onSave({
          id: initialData?.id,
          name: categoryName.trim(),
          image_url: imageUrl,
        });
      }
      setCategoryName('');
      setImageUrl('');
      setImagePreview('');
      setErrorMsg('');
      onClose();
    } catch (err) {
      const serverMsg = err.response?.data?.error?.message || err.message || 'Failed to save category';
      setErrorMsg(serverMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop overlay with blur */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Drawer Panel Container (width: 520px, bg: #111111) */}
      <div className="relative z-10 w-full max-w-[520px] h-full bg-[#111111] border-l border-white/[0.16] shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-200 select-none">
        
        {/* Top Section */}
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Header Bar (height: 79px, padding: 22px 28px) */}
          <div className="h-[79px] px-[28px] py-[22px] border-b border-white/[0.16] flex items-center justify-between shrink-0">
            <h2 className="text-[20px] font-medium text-white font-['Outfit']">
              {initialData ? 'Edit category' : 'Add category'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-[8px] border border-white/[0.1] hover:border-white/[0.25] text-stone-400 hover:text-white bg-white/[0.02] hover:bg-white/[0.06] transition-all cursor-pointer"
              title="Close panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form Content Body (padding: 28px) */}
          <form id="add-category-form" onSubmit={handleSubmit} className="p-[28px] space-y-5">
            {/* Inline Error Banner if any */}
            {errorMsg && (
              <div className="p-3 rounded-[8px] bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[13px] font-['Jost'] flex items-center gap-2">
                <span>⚠️ {errorMsg}</span>
              </div>
            )}

            {/* Category Image / Thumbnail Upload */}
            <div>
              <label className="block text-[13px] font-normal text-stone-300 font-['Jost'] mb-2">
                Category Image (Thumbnail)
              </label>

              <input
                type="file"
                ref={fileInputRef}
                accept="image/jpeg,image/png,image/webp,image/jpg"
                onChange={handleImageChange}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-[120px] rounded-[10px] border border-dashed border-white/[0.2] hover:border-[#EECF8F]/60 bg-[#161616] flex flex-col items-center justify-center gap-2 cursor-pointer transition-all overflow-hidden relative group"
              >
                {imagePreview ? (
                  <div className="w-full h-full relative flex items-center justify-center">
                    <img
                      src={imagePreview.startsWith('http') || imagePreview.startsWith('blob:') ? imagePreview : `${SERVER_BASE_URL}${imagePreview}`}
                      alt="Category Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-xs text-white gap-1.5 font-['Jost']">
                      <Upload className="w-4 h-4 text-[#EECF8F]" />
                      <span>Change Image</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-4">
                    <div className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.1] flex items-center justify-center text-stone-400 mb-1">
                      {uploadingImage ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#EECF8F]" />
                      ) : (
                        <ImageIcon className="w-4 h-4" />
                      )}
                    </div>
                    <span className="text-[13px] text-stone-300 font-['Jost']">
                      {uploadingImage ? 'Uploading & Optimizing WebP...' : 'Click to upload category image'}
                    </span>
                    <span className="text-[11px] text-[#8E8E93] font-['Jost'] mt-0.5">
                      PNG, JPG or WebP (Max 10MB)
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-normal text-stone-300 font-['Jost'] mb-2">
                Category name
              </label>
              
              {/* Input Box (height: 44px, radius: 10px, border: 1px solid rgba(255,255,255,0.16)) */}
              <input
                type="text"
                required
                autoFocus
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="Pets"
                className="w-full h-[44px] px-[14px] rounded-[10px] bg-[#161616] border border-white/[0.16] text-white placeholder:text-[#8E8E93]/70 text-[14px] font-['Jost'] outline-none focus:border-[#EECF8F]/70 focus:ring-1 focus:ring-[#EECF8F]/40 transition-all"
              />

              {/* Hint text */}
              <p className="text-[12px] text-[#8E8E93] font-['Jost'] mt-2">
                Shown on the category chip in the app. Name must be unique.
              </p>
            </div>
          </form>
        </div>

        {/* Bottom Footer Actions (padding: 24px 28px, border-top: 1px solid rgba(255,255,255,0.16)) */}
        <div className="p-[28px] border-t border-white/[0.16] flex items-center gap-3 bg-[#111111] shrink-0">
          {/* Save / Update Category Button */}
          <Button
            type="submit"
            form="add-category-form"
            loading={loading}
            variant="primary"
            size="lg"
            className="flex-1 h-[44px] rounded-[8px] text-[14px] font-medium"
          >
            {initialData ? 'Update Category' : 'Save Category'}
          </Button>

          {/* Cancel Button */}
          <Button
            type="button"
            variant="stroke"
            size="lg"
            onClick={onClose}
            className="flex-1 h-[44px] rounded-[8px] text-[14px] font-medium"
          >
            Cancel
          </Button>
        </div>

      </div>
    </div>
  );
};

