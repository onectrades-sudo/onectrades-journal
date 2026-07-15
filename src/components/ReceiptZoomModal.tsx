import React, { useState, useEffect, useRef } from 'react';
import { X, ZoomIn, ZoomOut, RotateCw, Move } from 'lucide-react';

interface ReceiptZoomModalProps {
  isOpen: boolean;
  imageSrc: string;
  onClose: () => void;
  lang?: string;
}

export function ReceiptZoomModal({ isOpen, imageSrc, onClose, lang = 'en' }: ReceiptZoomModalProps) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      // Reset values when opened
      setScale(1);
      setRotation(0);
      setPosition({ x: 0, y: 0 });
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Handle keyboard ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen || !imageSrc) return null;

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.25, 4));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.25, 0.5));
  const handleRotate = () => setRotation(prev => (prev + 90) % 360);
  const handleReset = () => {
    setScale(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-[100] flex flex-col justify-between p-4 md:p-6 select-none animate-fadeIn">
      {/* Top Header Controls */}
      <div className="flex items-center justify-between gap-4 bg-gray-950/60 p-4 border border-gray-850 rounded-2xl w-full max-w-4xl mx-auto z-10 backdrop-blur-md">
        <div className="flex flex-col">
          <span className="text-[10px] font-mono font-black text-fuchsia-400 uppercase tracking-widest">
            {lang === 'am' ? 'የሪሲት መመልከቻ' : 'Receipt Verifier'}
          </span>
          <span className="text-xs text-gray-300 font-bold">
            {lang === 'am' ? 'ሪሲቱን ለማጉላትና ለማንቀሳቀስ መቆጣጠሪያዎቹን ይጠቀሙ' : 'Interactive Zoom & Pan View'}
          </span>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-1.5 md:gap-2">
          <button
            type="button"
            onClick={handleZoomOut}
            title="Zoom Out"
            className="p-2 bg-gray-900 hover:bg-gray-850 border border-gray-800 text-gray-300 rounded-xl transition-all cursor-pointer active:scale-95"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          
          <span className="text-xs font-mono font-black text-gray-400 min-w-[50px] text-center bg-gray-950 px-2 py-1 rounded-lg border border-gray-900">
            {Math.round(scale * 100)}%
          </span>

          <button
            type="button"
            onClick={handleZoomIn}
            title="Zoom In"
            className="p-2 bg-gray-900 hover:bg-gray-850 border border-gray-800 text-gray-300 rounded-xl transition-all cursor-pointer active:scale-95"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleRotate}
            title="Rotate"
            className="p-2 bg-gray-900 hover:bg-gray-850 border border-gray-800 text-gray-300 rounded-xl transition-all cursor-pointer active:scale-95"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 bg-gray-900 hover:bg-gray-850 border border-gray-800 text-[10px] font-black uppercase tracking-wider text-gray-300 rounded-xl transition-all cursor-pointer active:scale-95"
          >
            {lang === 'am' ? 'እንደበፊቱ አድርግ' : 'Reset'}
          </button>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="p-2 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 rounded-xl transition-all cursor-pointer active:scale-95"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Image Stage */}
      <div 
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`flex-1 w-full flex items-center justify-center overflow-hidden relative ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale}) rotate(${rotation}deg)`,
            transition: isDragging ? 'none' : 'transform 0.15s ease-out'
          }}
          className="max-w-[90%] max-h-[80vh] flex items-center justify-center pointer-events-none"
        >
          <img
            src={imageSrc}
            alt="Zoomed Receipt"
            className="rounded-lg shadow-2xl border border-gray-850 object-contain select-none max-w-full max-h-full"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Drag/Pan Help Overlay */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-gray-950/70 backdrop-blur-md px-3.5 py-2 border border-gray-850 rounded-full text-[10px] font-mono text-gray-400 uppercase tracking-wider pointer-events-none flex items-center gap-2 shadow-lg">
          <Move className="w-3.5 h-3.5 text-fuchsia-400 animate-pulse" />
          <span>{lang === 'am' ? 'ለመጎተት ማውሱን ተጭነው ያንቀሳቅሱ' : 'Click & drag to pan / scroll to zoom'}</span>
        </div>
      </div>
    </div>
  );
}
