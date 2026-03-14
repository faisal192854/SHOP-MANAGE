'use client';

import { useState, useRef } from 'react';
import { 
  X, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  AlignLeft, 
  Trash2, 
  Check,
  Upload,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Image from 'next/image';

interface EditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  onDelete?: () => void;
  initialData?: any;
  type: 'task' | 'note';
}

export default function EditorModal({ 
  isOpen, 
  onClose, 
  onSave, 
  onDelete,
  initialData,
  type 
}: EditorModalProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [image, setImage] = useState(initialData?.image || initialData?.imageUrl || '');
  const [link, setLink] = useState(initialData?.link || '');
  const [linkText, setLinkText] = useState(initialData?.linkText || '');
  const [isLinkInputOpen, setIsLinkInputOpen] = useState(false);
  const [tempLinkUrl, setTempLinkUrl] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const insertLinkAtSelection = () => {
    if (!textareaRef.current) return;
    
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const selectedText = description.substring(start, end);
    
    if (!selectedText && !tempLinkUrl) {
      setIsLinkInputOpen(false);
      return;
    }

    const linkMarkdown = `[${selectedText || 'link'}](${tempLinkUrl})`;
    const newDescription = description.substring(0, start) + linkMarkdown + description.substring(end);
    
    setDescription(newDescription);
    setTempLinkUrl('');
    setIsLinkInputOpen(false);

    // Refocus and set cursor after the link
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        const newCursorPos = start + linkMarkdown.length;
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  };

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({
      title,
      description,
      image,
      imageUrl: image, // for tasks
      link,
      linkText,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-[100] overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
            <h3 className="text-lg font-bold text-zinc-900">
              {initialData ? 'Edit' : 'Add'} {type === 'task' ? 'Task' : 'Note'}
            </h3>
            <button 
              onClick={onClose} 
              className="p-2 hover:bg-zinc-200 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-zinc-500" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto space-y-6">
            {/* Image Section */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Image</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="relative aspect-video rounded-2xl bg-zinc-50 border-2 border-dashed border-zinc-200 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-300 transition-all overflow-hidden group"
              >
                {image ? (
                  <>
                    <Image 
                      src={image} 
                      alt="Preview" 
                      fill 
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white text-xs font-bold bg-black/50 px-3 py-1.5 rounded-full backdrop-blur-sm">Change Image</span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-zinc-400">
                    <Upload className="w-8 h-8" />
                    <span className="text-xs font-bold">Upload Image</span>
                  </div>
                )}
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleImageUpload} 
              />
            </div>

            {/* Title */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all font-medium"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Description</label>
              <textarea
                ref={textareaRef}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add more details..."
                className="w-full min-h-[120px] px-4 py-3 rounded-xl border border-zinc-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all resize-none text-zinc-600"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-zinc-100 flex items-center justify-between bg-zinc-50/50">
            {onDelete ? (
              <button 
                onClick={onDelete}
                className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                title="Delete"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            ) : <div />}
            
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2.5 text-sm font-bold text-zinc-500 hover:bg-zinc-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!title.trim()}
                className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 disabled:opacity-50"
              >
                Save {type === 'task' ? 'Task' : 'Note'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
