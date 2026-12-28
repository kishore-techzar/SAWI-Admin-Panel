import { useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';

/**
 * Delete Confirmation Modal matching Figma Spec (420 x 354):
 * - Circular icon: 60x60, bg: rgba(70, 5, 13, 1) (#46050D)
 * - Title: Delete [ItemName]? (Outfit 22.7px)
 * - Description: Jost 14px (21px line-height)
 * - Common Buttons: "Delete Subcategory" / "Delete Category" & "Cancel"
 */
export const DeleteConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  onHideInstead,
  title,
  itemName = 'category',
  itemType = 'category', // 'category' | 'subcategory' | 'user' | 'post'
  description,
  confirmText,
  livePostsCount = 0,
}) => {
  const [loading, setLoading] = useState(false);

  const hasLivePosts = Number(livePostsCount) > 0;

  const handleConfirm = async () => {
    setLoading(true);
    try {
      if (onConfirm) await onConfirm();
      onClose();
    } catch (error) {
      console.error('Delete error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleHide = async () => {
    setLoading(true);
    try {
      if (onHideInstead) await onHideInstead();
      onClose();
    } catch (error) {
      console.error('Hide error:', error);
    } finally {
      setLoading(false);
    }
  };

  const modalTitle = title || (hasLivePosts ? `Cannot Delete ${itemName}` : `Delete ${itemName}?`);
  const modalDesc =
    description ||
    (hasLivePosts
      ? `This ${itemType} has ${livePostsCount} active live listing${Number(livePostsCount) > 1 ? 's' : ''}. Categories with live listings cannot be deleted. You can hide this category to stop it from appearing in the marketplace feed.`
      : `This ${itemType} has no active posts. It will be safely removed from the marketplace.`);
  const actionButtonText = confirmText || `Delete ${itemType.charAt(0).toUpperCase() + itemType.slice(1)}`;

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-[420px]">
      <div className="w-full flex flex-col items-center text-center p-2">
        {/* Circular Delete Icon (60x60, bg: #46050D) */}
        <div className="w-[60px] h-[60px] rounded-full bg-[#46050D] flex items-center justify-center mb-[20px] shadow-lg shadow-[#46050D]/30 border border-[#6b0915]/50">
          <img
            src="/Assets/categories/Deletecategory.svg"
            alt="Delete Icon"
            className="w-[30px] h-[30px] object-contain"
          />
        </div>

        {/* Modal Title (Outfit 22.7px) */}
        <h2 className="text-[22.7px] font-normal leading-tight text-white font-['Outfit'] mb-[10px]">
          {modalTitle}
        </h2>

        {/* Description (Jost 14px, line-height 21px) */}
        <p className="max-w-[320px] text-[14px] leading-[21px] font-normal text-[#8E8E93] font-['Jost'] mb-[26px]">
          {modalDesc}
        </p>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-[10px]">
          {hasLivePosts ? (
            <>
              {/* If Category has live posts: Block deletion and offer Hide instead */}
              <Button
                variant="primary"
                size="lg"
                loading={loading}
                onClick={handleHide}
                className="w-full h-[44px] rounded-[8px] text-[14px] font-medium"
              >
                Hide {itemType.charAt(0).toUpperCase() + itemType.slice(1)} Instead
              </Button>

              <Button
                variant="stroke"
                size="lg"
                disabled={loading}
                onClick={onClose}
                className="w-full h-[44px] rounded-[8px] text-[14px] font-medium"
              >
                Close
              </Button>
            </>
          ) : (
            <>
              {/* If 0 posts: Normal delete allowed */}
              <Button
                variant="primary"
                size="lg"
                loading={loading}
                onClick={handleConfirm}
                className="w-full h-[44px] rounded-[8px] text-[14px] font-medium bg-[#E05364] hover:bg-[#c93f50] border-none"
              >
                {actionButtonText}
              </Button>

              <Button
                variant="stroke"
                size="lg"
                disabled={loading}
                onClick={onClose}
                className="w-full h-[44px] rounded-[8px] text-[14px] font-medium"
              >
                Cancel
              </Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};

