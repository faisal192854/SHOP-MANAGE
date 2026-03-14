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
          className="bg-white rounded-[40px] shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col min-h-[80vh] max-h-[90vh]"
        >
          {/* Main Content Area - Blog Style */}
          <div className="flex-1 bg-white p-8 md:p-12 overflow-y-auto flex flex-col relative">
            {/* Close Button */}
            <button 
              onClick={onClose} 
              className="absolute top-8 right-8 p-3 bg-zinc-50 hover:bg-zinc-100 rounded-full transition-colors z-10"
            >
              <X className="w-6 h-6 text-zinc-400" />
            </button>

            <div className="max-w-3xl mx-auto w-full space-y-10">
              {/* Cover Image Section */}
              <div className="relative group">
                <div className={`w-full h-64 rounded-[32px] overflow-hidden bg-zinc-100 border-2 border-dashed border-zinc-200 flex flex-col items-center justify-center transition-all group-hover:border-indigo-300 ${image ? 'border-none' : ''}`}>
                  {image ? (
                    <>
                      <Image 
                        src={image} 
                        alt="Cover" 
                        fill 
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button 
                          onClick={() => fileInputRef.current?.click()}
                          className="bg-white/90 backdrop-blur px-6 py-2.5 rounded-full text-sm font-bold text-zinc-900 shadow-xl flex items-center gap-2 hover:scale-105 transition-transform"
                        >
                          <Upload className="w-4 h-4" /> Change Cover
                        </button>
                      </div>
                    </>
                  ) : (
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="flex flex-col items-center gap-3 text-zinc-400 hover:text-indigo-500 transition-colors"
                    >
                      <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center">
                        <ImageIcon className="w-8 h-8" />
                      </div>
                      <span className="text-sm font-bold uppercase tracking-widest">Add Cover Image</span>
                    </button>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleImageUpload} 
                  />
                </div>
              </div>

              {/* Title Section */}
              <div className="space-y-6">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter a catchy title..."
                  className="w-full text-4xl md:text-5xl font-black text-zinc-900 placeholder:text-zinc-200 outline-none border-none bg-transparent tracking-tight"
                />
              </div>

              {/* Description Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <AlignLeft className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-widest">Content</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AnimatePresence>
                      {isLinkInputOpen && (
                        <motion.div 
                          initial={{ opacity: 0, x: 10, width: 0 }}
                          animate={{ opacity: 1, x: 0, width: 'auto' }}
                          exit={{ opacity: 0, x: 10, width: 0 }}
                          className="flex items-center gap-2 bg-zinc-100 rounded-full px-3 py-1 overflow-hidden"
                        >
                          <input 
                            type="text" 
                            value={tempLinkUrl}
                            onChange={(e) => setTempLinkUrl(e.target.value)}
                            placeholder="https://..."
                            className="bg-transparent text-xs outline-none w-32 md:w-48"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') insertLinkAtSelection();
                              if (e.key === 'Escape') setIsLinkInputOpen(false);
                            }}
                          />
                          <button 
                            onClick={insertLinkAtSelection}
                            className="text-indigo-600 hover:text-indigo-700"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <button 
                      onClick={() => setIsLinkInputOpen(!isLinkInputOpen)}
                      className={`p-2 rounded-full transition-colors ${isLinkInputOpen ? 'bg-indigo-100 text-indigo-600' : 'hover:bg-zinc-100 text-zinc-400'}`}
                      title="Insert Link to Selection"
                    >
                      <LinkIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <textarea
                  ref={textareaRef}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Start writing your story here..."
                  className="w-full min-h-[200px] text-lg text-zinc-700 placeholder:text-zinc-200 outline-none border-none bg-transparent leading-relaxed resize-none"
                />
              </div>

              {/* Link Section */}
              <div className="p-8 bg-zinc-50 rounded-[32px] border border-zinc-100 space-y-4">
                <div className="flex items-center gap-2 text-zinc-400 mb-2">
                  <LinkIcon className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-widest">Reference Link</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={linkText}
                    onChange={(e) => setLinkText(e.target.value)}
                    placeholder="Link Display Text (e.g. Visit Website)"
                    className="w-full px-5 py-3 bg-white border border-zinc-200 rounded-2xl outline-none focus:border-indigo-500 transition-all text-sm font-medium"
                  />
                  <div className="relative">
                    <input
                      type="text"
                      value={link}
                      onChange={(e) => setLink(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full px-5 py-3 bg-white border border-zinc-200 rounded-2xl outline-none focus:border-indigo-500 transition-all text-sm font-medium pr-10"
                    />
                    {link && (
                      <a href={link} target="_blank" rel="noopener noreferrer" className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-500 hover:text-indigo-700">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-12 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {onDelete && (
                    <button 
                      onClick={onDelete}
                      className="flex items-center gap-2 px-6 py-3 text-sm font-bold text-rose-500 hover:bg-rose-50 rounded-full transition-colors"
                    >
                      <Trash2 className="w-4 h-4" /> Delete
                    </button>
                  )}
                </div>
                <button
                  onClick={handleSave}
                  disabled={!title.trim()}
                  className="px-10 py-4 bg-indigo-600 text-white rounded-full font-black text-lg hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-200 disabled:opacity-50 disabled:scale-95 flex items-center gap-3"
                >
                  <Check className="w-6 h-6" />
                  Save {type === 'task' ? 'Task' : 'Note'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
