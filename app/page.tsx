'use client';

import { useState } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import KanbanBoard from '@/components/KanbanBoard';
import CalendarView from '@/components/CalendarView';
import CustomerManagement from '@/components/CustomerManagement';
import CalculatorView from '@/components/CalculatorView';
import StoreView from '@/components/StoreView';
import ShopSettings from '@/components/ShopSettings';
import { Project } from '@/types';
import { INITIAL_PROJECTS } from '@/lib/constants';

export default function Home() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [projects, setProjects] = useState<Project[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('projects');
      if (saved) return JSON.parse(saved);
      // If no projects in localStorage, save the initial ones
      localStorage.setItem('projects', JSON.stringify(INITIAL_PROJECTS));
      return INITIAL_PROJECTS;
    }
    return INITIAL_PROJECTS;
  });
  const [activeProjectId, setActiveProjectId] = useState<string>(projects[0].id);
  const [currentView, setCurrentView] = useState<'kanban' | 'calendar' | 'customer' | 'calculator' | 'store' | 'settings'>('kanban');

  const activeProject = projects.find(p => p.id === activeProjectId) || projects[0];

  return (
    <div className="flex h-screen w-full bg-zinc-50 overflow-hidden font-sans">
      <Sidebar 
        isCollapsed={isSidebarCollapsed} 
        setIsCollapsed={setIsSidebarCollapsed}
        projects={projects}
        setProjects={setProjects}
        activeProjectId={activeProjectId}
        setActiveProjectId={setActiveProjectId}
        currentView={currentView}
        setCurrentView={setCurrentView}
      />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-zinc-200 flex items-center px-6 shrink-0 justify-between font-mono">
          <div className="flex items-center gap-4">
            <div className="text-xl font-semibold text-zinc-900">
              {currentView === 'calculator' ? 'Profit Calculator' : currentView === 'store' ? 'Product Store' : currentView === 'settings' ? 'Shop Settings' : activeProject.name}
            </div>
            <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium border border-indigo-100">
              {currentView === 'calculator' || currentView === 'store' || currentView === 'settings' ? 'Utility' : 'Active Project'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-sm font-medium text-zinc-600">
              JD
            </div>
          </div>
        </header>
        
        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto scroll-smooth bg-zinc-50">
          <div className="flex flex-col">
            <div className="w-full min-h-screen flex flex-col">
              {currentView === 'kanban' ? (
                <KanbanBoard activeProjectId={activeProjectId} />
              ) : currentView === 'calendar' ? (
                <CalendarView activeProjectId={activeProjectId} />
              ) : currentView === 'customer' ? (
                <CustomerManagement activeProjectId={activeProjectId} />
              ) : currentView === 'store' ? (
                <StoreView activeProjectId={activeProjectId} />
              ) : currentView === 'settings' ? (
                <ShopSettings 
                  activeProjectId={activeProjectId} 
                  projects={projects} 
                  setProjects={setProjects} 
                />
              ) : (
                <CalculatorView activeProjectId={activeProjectId} />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
