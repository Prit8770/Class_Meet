import React from 'react';
import { Sparkles, Check, Image as ImageIcon, EyeOff } from 'lucide-react';
import { Modal } from '../common/Modal';
import { VirtualBackgroundOption } from '../../types';

interface VirtualBackgroundModalProps {
  isOpen: boolean;
  onClose: () => void;
  options: VirtualBackgroundOption[];
  selectedOption: VirtualBackgroundOption;
  onSelectOption: (option: VirtualBackgroundOption) => void;
}

export const VirtualBackgroundModal: React.FC<VirtualBackgroundModalProps> = ({
  isOpen,
  onClose,
  options,
  selectedOption,
  onSelectOption,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Virtual Backgrounds & Studio Effects"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-6 text-slate-800 dark:text-slate-100">
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Enhance your video presence with high-definition canvas background blur or professional architectural environments.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {options.map((opt) => {
            const isSelected = selectedOption.id === opt.id;

            return (
              <button
                key={opt.id}
                onClick={() => onSelectOption(opt)}
                className={`group relative h-36 rounded-[18px] overflow-hidden border-2 transition-all duration-200 text-left flex flex-col justify-end p-3 shadow-md ${
                  isSelected
                    ? 'border-primary-500 ring-4 ring-primary-500/20 scale-[1.02]'
                    : 'border-black/10 dark:border-white/10 hover:border-white/30 hover:scale-[1.01]'
                }`}
              >
                {/* Background visual representation */}
                {opt.type === 'none' && (
                  <div className="absolute inset-0 bg-gradient-to-tr from-slate-800 to-slate-700 flex items-center justify-center">
                    <EyeOff className="w-8 h-8 text-slate-400" />
                  </div>
                )}
                {opt.type === 'blur' && (
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/80 via-purple-900/80 to-slate-900 backdrop-blur-xl flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-amber-400 animate-pulse" />
                  </div>
                )}
                {opt.type === 'image' && opt.imageUrl && (
                  <img
                    src={opt.imageUrl}
                    alt={opt.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}

                {/* Gradient overlay for readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                {/* Label & Selection tick */}
                <div className="relative z-10 flex items-center justify-between w-full">
                  <span className="text-xs font-bold text-white truncate max-w-[80%] drop-shadow">
                    {opt.name}
                  </span>
                  {isSelected && (
                    <div className="p-1 rounded-full bg-primary-600 text-white shadow">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-[14px] bg-primary-600 hover:bg-primary-500 text-white font-bold text-sm shadow-lg shadow-primary-500/25 transition-all"
          >
            Apply & Return to Call
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default VirtualBackgroundModal;
