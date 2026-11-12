import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from './Modal';
import { Button } from './Button';
import { useAuth } from '../context/AuthContext';

export const LogoutModal = ({ isOpen, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleConfirmLogout = async () => {
    setLoading(true);
    try {
      await logout();
      onClose();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-[326px]">
      <div className="w-full flex flex-col items-center text-center">
        {/* Circular Icon Container */}
        <div className="w-[52.6px] h-[52.6px] rounded-full bg-[#46050D]/80 flex items-center justify-center mb-[20px] shadow-lg shadow-[#46050D]/20">
          <img
            src="/Assets/Common_Images/logout.svg"
            alt="Logout Icon"
            className="w-[41px] h-[44px] object-contain"
          />
        </div>

        {/* Title */}
        <h2 className="text-[24px] font-medium leading-none text-white font-['Outfit'] capitalize mb-[6px]">
          Sign Out?
        </h2>

        {/* Subtitle / Description */}
        <p className="w-[234px] text-[14px] font-normal leading-[1.3] text-[#ACAEAF] font-['Jost'] mb-[24px]">
          You will need to sign in again to manage SAWI.
        </p>

        {/* Action Buttons Container (278px width, 10px gap) */}
        <div className="w-full max-w-[278px] flex flex-col gap-[10px]">
          {/* Sign Out Button */}
          <Button
            variant="primary"
            size="lg"
            loading={loading}
            onClick={handleConfirmLogout}
            className="h-[44px] text-[14px]"
          >
            Sign Out
          </Button>

          {/* Cancel Button */}
          <Button
            variant="stroke"
            size="lg"
            disabled={loading}
            onClick={onClose}
            className="h-[44px] text-[14px]"
          >
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
};

