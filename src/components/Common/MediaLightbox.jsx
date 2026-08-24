import React from 'react';
import { X, ZoomIn, Download, ExternalLink, FileText, Image as ImageIcon } from 'lucide-react';

export default function MediaLightbox({ mediaItem, onClose }) {
  if (!mediaItem) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in">
      <div className="relative max-w-4xl w-full max-h-[90vh] bg-slate-900 border border-slate-700/80 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-civic-400" />
            <span className="text-sm font-semibold text-slate-100">{mediaItem.name || 'Evidence Media'}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Media Display */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-950">
          {mediaItem.type === 'image' ? (
            <img
              src={mediaItem.url}
              alt={mediaItem.caption || 'Incident Evidence'}
              className="max-h-[70vh] w-auto max-w-full rounded-lg object-contain shadow-md"
            />
          ) : mediaItem.type === 'video' ? (
            <div className="text-center p-12">
              <video src={mediaItem.url} controls className="max-h-[60vh] rounded-lg" />
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 flex flex-col items-center gap-2">
              <FileText className="w-12 h-12 text-slate-500" />
              <p className="text-sm font-medium text-slate-300">{mediaItem.name}</p>
            </div>
          )}
        </div>

        {/* Footer info */}
        {mediaItem.caption && (
          <div className="px-5 py-3 bg-slate-900/90 border-t border-slate-800 text-xs text-slate-300 flex items-center justify-between">
            <span><strong>Caption:</strong> {mediaItem.caption}</span>
            <span className="text-slate-500 font-mono">Verified Citizen Upload</span>
          </div>
        )}
      </div>
    </div>
  );
}
