'use client';

import React, { useEffect } from 'react';
import { WindowPanel } from './WindowPanel';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  showCloseButton?: boolean;
}

export function Modal({ isOpen, onClose, title, children, showCloseButton = true }: ModalProps) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      return () => document.removeEventListener('keydown', handleEsc);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/70 z-50" onClick={onClose} />
      <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
        <div className="pointer-events-auto w-full max-w-lg mx-4 scale-95 animate-[pageEnter]">
          <WindowPanel 
            title={title}
            actions={showCloseButton ? (
              <button
                onClick={onClose}
                className="w-5 h-5 flex items-center justify-center rounded hover:bg-[#2A2A30] transition-colors text-[#A1A1AA] hover:text-[#EF4444]"
                title="Close"
              >
                ✕
              </button>
            ) : undefined}
          >
            {children}
          </WindowPanel>
        </div>
      </div>
    </>
  );
}
