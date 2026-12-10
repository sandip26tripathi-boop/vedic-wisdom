import React, { useState } from 'react';
import { X, Trash2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Language } from '../../types/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';

interface DeleteDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: Language;
  onDeletedSuccess?: () => void;
}

export const DeleteDataModal: React.FC<DeleteDataModalProps> = ({
  isOpen,
  onClose,
  currentLang,
  onDeletedSuccess
}) => {
  const isHi = currentLang === 'hi';
  const { user, deleteAllAccountData } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen) return null;

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteAllAccountData();
      onDeletedSuccess?.();
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3B2410]/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-data-modal-title"
        className="w-full max-w-md rounded-3xl bg-[#FDFBF5] border-2 border-rose-400 shadow-2xl overflow-hidden text-[#3B2410]"
      >
        <div className="px-5 py-4 bg-rose-50 border-b border-rose-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-rose-900">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <h2 id="delete-data-modal-title" className="font-serif text-base sm:text-lg font-extrabold">
              {isHi ? 'मेरा सारा डेटा स्थायी रूप से हटाएं' : 'Delete All My Data Permanently'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isHi ? 'डेटा हटाना रद्द करें' : 'Cancel deletion'}
            className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3 text-xs sm:text-sm leading-relaxed">
          <p className="font-semibold text-[#4A2E16]">
            {isHi
              ? 'पुष्टि करने पर, वास्तुवेद एआई — वैदिक विज़डम निम्नलिखित सभी रिकॉर्ड स्थायी रूप से मिटा देगा:'
              : 'Upon confirmation, VastuVeda AI — Vedic Wisdom will permanently erase all of your records:'}
          </p>

          <ul className="space-y-1.5 p-3.5 rounded-2xl bg-[#FFFDF8] border border-[#DEC07C] text-xs font-medium text-[#3B2410]">
            <li>
              •{' '}
              {isHi
                ? 'क्लाउड डेटाबेस में सहेजी गई आपकी सभी वास्तु रिपोर्ट्स'
                : 'All Vastu reports & records stored in cloud database'}{' '}
              {user?.email ? `(${user.email})` : ''}
            </li>
            <li>
              •{' '}
              {isHi
                ? 'ब्राउज़र का पूरा स्थानीय स्टोरेज एवं सत्र ड्राफ्ट डेटा'
                : 'All browser local storage and session form drafts'}
            </li>
            <li>
              •{' '}
              {isHi
                ? 'ऑफ़लाइन सिंक कतार एवं सक्रिय लॉगिन सत्र (स्वचालित साइन-आउट)'
                : 'Offline sync queue & active session (clean automatic sign-out)'}
            </li>
          </ul>

          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>
              {isHi
                ? 'यह प्रक्रिया पूर्णतः सुरक्षित है और तुरंत लागू होती है। आप किसी भी समय नया वास्तु ऑडिट फिर से शुरू कर सकते हैं।'
                : 'This action is immediate and irreversible. You can run a fresh zero-retention audit anytime afterwards.'}
            </span>
          </div>
        </div>

        <div className="px-5 py-4 bg-[#FAF0D7] border-t border-[#DEC07C] flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] text-xs font-bold hover:bg-[#F3E3C3] cursor-pointer"
          >
            {isHi ? 'रद्द करें' : 'Cancel'}
          </button>

          <button
            type="button"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-md cursor-pointer disabled:opacity-60"
          >
            <Trash2 className="w-4 h-4" />
            <span>
              {isDeleting
                ? isHi
                  ? 'हटाया जा रहा है...'
                  : 'Deleting All Data...'
                : isHi
                ? 'हाँ, सारा डेटा हटाएं'
                : 'Yes, Delete All My Data'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
