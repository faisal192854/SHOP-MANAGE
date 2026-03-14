'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import StoreView from '@/components/StoreView';
import { Project } from '@/types';
import { ShoppingBag, AlertCircle, Lock } from 'lucide-react';
import Link from 'next/link';
import { INITIAL_PROJECTS } from '@/lib/constants';

export default function PublicShopPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFoundButUnpublished, setIsFoundButUnpublished] = useState(false);

  useEffect(() => {
    const loadShop = () => {
      try {
        let projects: Project[] = [];
        const savedProjects = localStorage.getItem('projects');
        
        if (savedProjects) {
          projects = JSON.parse(savedProjects);
        } else {
          // Fallback to initial projects if localStorage is empty
          projects = INITIAL_PROJECTS;
        }

        // Case-insensitive slug matching
        const found = projects.find(p => p.slug?.toLowerCase() === slug?.toLowerCase());
        
        if (found) {
          if (found.isPublished) {
            setProject(found);
            setIsFoundButUnpublished(false);
          } else {
            // Shop exists but is not published
            setProject(null);
            setIsFoundButUnpublished(true);
          }
        } else {
          setProject(null);
          setIsFoundButUnpublished(false);
        }
      } catch (err) {
        console.error('Error loading shop:', err);
      } finally {
        setLoading(false);
      }
    };
    
    loadShop();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fcfcfc]">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-zinc-200 rounded-full mb-4"></div>
          <div className="h-4 w-32 bg-zinc-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (isFoundButUnpublished) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fcfcfc] p-6 text-center">
        <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mb-6">
          <Lock className="w-10 h-10 text-amber-500" />
        </div>
        <h1 className="text-3xl font-serif italic text-zinc-900 mb-2">Shop is Private</h1>
        <p className="text-zinc-500 max-w-md mb-8">
          This shop exists but is currently not published for public viewing.
        </p>
        <Link 
          href="/"
          className="px-6 py-3 bg-zinc-900 text-white font-bold rounded-2xl hover:bg-zinc-800 transition-all"
        >
          Go Back Home
        </Link>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fcfcfc] p-6 text-center">
        <div className="w-20 h-20 bg-zinc-100 rounded-full flex items-center justify-center mb-6">
          <AlertCircle className="w-10 h-10 text-zinc-300" />
        </div>
        <h1 className="text-3xl font-serif italic text-zinc-900 mb-2">Shop Not Found</h1>
        <p className="text-zinc-500 max-w-md mb-8">
          The shop you are looking for doesn&apos;t exist. Please check the URL and try again.
        </p>
        <Link 
          href="/"
          className="px-6 py-3 bg-zinc-900 text-white font-bold rounded-2xl hover:bg-zinc-800 transition-all"
        >
          Go Back Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfcfc]">
      <StoreView activeProjectId={project.id} isAdmin={false} />
      
      {/* Footer for Public View */}
      <footer className="py-12 border-t border-zinc-100 text-center">
        <div className="flex items-center justify-center gap-2 text-zinc-400 text-sm font-medium">
          <span>Powered by</span>
          <div className="flex items-center gap-1 text-zinc-900">
            <ShoppingBag className="w-4 h-4" />
            <span className="font-bold tracking-tight">KanbanFlow Store</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
