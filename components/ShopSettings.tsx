'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { 
  Save, 
  Globe, 
  Image as ImageIcon, 
  Type, 
  CheckCircle, 
  XCircle,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { Project } from '../types';

interface ShopSettingsProps {
  activeProjectId: string;
  projects: Project[];
  setProjects: (projects: Project[]) => void;
}

export default function ShopSettings({ activeProjectId, projects, setProjects }: ShopSettingsProps) {
  const activeProject = projects.find(p => p.id === activeProjectId);
  
  const [brandName, setBrandName] = useState(activeProject?.brandName || '');
  const [logo, setLogo] = useState(activeProject?.logo || '');
  const [logoDescription, setLogoDescription] = useState(activeProject?.logoDescription || '');
  const [whatsappNumber, setWhatsappNumber] = useState(activeProject?.whatsappNumber || '');
  const [slug, setSlug] = useState(activeProject?.slug || '');
  const [isPublished, setIsPublished] = useState(activeProject?.isPublished || false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const initSettings = () => {
      if (activeProject) {
        setBrandName(activeProject.brandName || '');
        setLogo(activeProject.logo || '');
        setLogoDescription(activeProject.logoDescription || '');
        setWhatsappNumber(activeProject.whatsappNumber || '');
        setSlug(activeProject.slug || '');
        setIsPublished(activeProject.isPublished || false);
      }
    };
    
    initSettings();
  }, [activeProject]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setLogo(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    setError(null);
    setSuccess(false);

    // Validate slug
    if (slug) {
      const slugRegex = /^[a-z0-9-_]+$/;
      if (!slugRegex.test(slug)) {
        setError('Slug can only contain lowercase letters, numbers, hyphens, and underscores.');
        return;
      }

      // Check for uniqueness
      const isDuplicate = projects.some(p => p.id !== activeProjectId && p.slug === slug);
      if (isDuplicate) {
        setError('This shop URL is already taken. Please choose another one.');
        return;
      }
    }

    const updatedProjects = projects.map(p => {
      if (p.id === activeProjectId) {
        return {
          ...p,
          brandName,
          logo,
          logoDescription,
          whatsappNumber,
          slug,
          isPublished
        };
      }
      return p;
    });

    setProjects(updatedProjects);
    localStorage.setItem('projects', JSON.stringify(updatedProjects));
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  if (!activeProject) return null;

  return (
    <div className="p-8 max-w-4xl mx-auto w-full">
      <div className="mb-10">
        <h2 className="text-3xl font-bold text-zinc-900 tracking-tight">Shop Settings</h2>
        <p className="text-zinc-500 mt-2">Configure your online store appearance and visibility.</p>
      </div>

      <div className="space-y-8 bg-white p-8 rounded-[32px] border border-zinc-200 shadow-sm">
        {/* Brand Name */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-bold text-zinc-700">
            <Type className="w-4 h-4 text-zinc-400" />
            Brand Name
          </label>
          <input
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="e.g. Fashion Mart"
            className="w-full px-5 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
          />
        </div>

        {/* Logo Upload */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-bold text-zinc-700">
            <ImageIcon className="w-4 h-4 text-zinc-400" />
            Shop Logo
          </label>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="flex-1 px-5 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
              {logo && (
                <div className="w-16 h-16 rounded-2xl border border-zinc-200 overflow-hidden bg-zinc-100 shrink-0 relative">
                  <Image 
                    src={logo} 
                    alt="Logo Preview" 
                    fill 
                    className="object-contain" 
                    referrerPolicy="no-referrer"
                  />
                  <button 
                    onClick={() => setLogo('')}
                    className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-sm"
                  >
                    <XCircle className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
            <p className="text-xs text-zinc-400 italic">Upload your brand logo (square or circular recommended).</p>
          </div>
        </div>

        {/* Logo Description */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-bold text-zinc-700">
            <Type className="w-4 h-4 text-zinc-400" />
            Logo Description
          </label>
          <input
            type="text"
            value={logoDescription}
            onChange={(e) => setLogoDescription(e.target.value)}
            placeholder="e.g. Minimalist store logo"
            className="w-full px-5 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
          />
        </div>

        {/* WhatsApp Number */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-bold text-zinc-700">
            <div className="w-4 h-4 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-zinc-400" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
            </div>
            WhatsApp Number
          </label>
          <input
            type="text"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="e.g. +8801234567890"
            className="w-full px-5 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
          />
          <p className="text-xs text-zinc-400">Include country code (e.g., +880 for Bangladesh).</p>
        </div>

        {/* Shop Slug / URL */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-bold text-zinc-700">
            <Globe className="w-4 h-4 text-zinc-400" />
            Unique Shop URL
          </label>
          <div className="flex items-center gap-2">
            <span className="text-zinc-400 font-medium">{typeof window !== 'undefined' ? window.location.origin : ''}/</span>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              placeholder="fashion-mart"
              className="flex-1 px-5 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            />
          </div>
          {slug && activeProject.isPublished && (
            <div className="mt-2 p-3 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between">
              <div className="text-xs font-medium text-indigo-700 truncate">
                Your shop is live at: <span className="font-bold underline">{typeof window !== 'undefined' ? window.location.origin : ''}/{activeProject.slug}</span>
              </div>
              <a 
                href={`/${activeProject.slug}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 hover:text-indigo-800"
              >
                Visit Shop
              </a>
            </div>
          )}
          {isPublished && !activeProject.isPublished && (
            <p className="mt-2 text-xs text-amber-600 font-medium flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Click &quot;Save Settings&quot; to publish your shop and generate the link.
            </p>
          )}
          <p className="text-xs text-zinc-400">This will be the unique link to your shop.</p>
        </div>

        {/* Visibility */}
        <div className="pt-4 border-t border-zinc-100">
          <div className="flex items-center justify-between p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
            <div>
              <div className="font-bold text-zinc-900">Publish Shop</div>
              <div className="text-xs text-zinc-500">Make your shop visible to the public</div>
            </div>
            <button
              onClick={() => setIsPublished(!isPublished)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                isPublished ? 'bg-emerald-500' : 'bg-zinc-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isPublished ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-medium"
          >
            <AlertCircle className="w-5 h-5" />
            {error}
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3 text-emerald-600 text-sm font-medium"
          >
            <CheckCircle className="w-5 h-5" />
            Settings saved successfully!
          </motion.div>
        )}

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="w-full py-4 bg-zinc-900 text-white font-bold rounded-2xl hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 shadow-xl shadow-zinc-200"
        >
          <Save className="w-5 h-5" />
          Save Settings
        </button>
      </div>
    </div>
  );
}
