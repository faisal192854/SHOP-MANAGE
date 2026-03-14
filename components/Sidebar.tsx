'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  CheckSquare, 
  ChevronLeft, 
  ChevronRight,
  LogOut,
  Folder,
  Plus,
  Edit2,
  Trash2,
  ChevronDown,
  Calendar,
  LayoutDashboard,
  Users,
  Calculator,
  ShoppingBag,
  Settings
} from 'lucide-react';
import { Project } from '../types';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  projects: Project[];
  setProjects: (projects: Project[]) => void;
  activeProjectId: string;
  setActiveProjectId: (id: string) => void;
  currentView: 'kanban' | 'calendar' | 'customer' | 'calculator' | 'store' | 'settings';
  setCurrentView: (view: 'kanban' | 'calendar' | 'customer' | 'calculator' | 'store' | 'settings') => void;
}

export default function Sidebar({ 
  isCollapsed, 
  setIsCollapsed,
  projects,
  setProjects,
  activeProjectId,
  setActiveProjectId,
  currentView,
  setCurrentView
}: SidebarProps) {
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingProjectName, setEditingProjectName] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const activeProject = projects.find(p => p.id === activeProjectId) || projects[0];

  const handleCreateProject = () => {
    if (newProjectName.trim()) {
      const name = newProjectName.trim();
      const slug = name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
      
      const newProject: Project = {
        id: Math.random().toString(36).substring(7),
        name,
        slug,
        isPublished: false
      };
      const updatedProjects = [...projects, newProject];
      setProjects(updatedProjects);
      localStorage.setItem('projects', JSON.stringify(updatedProjects));
      setActiveProjectId(newProject.id);
      setNewProjectName('');
      setIsCreatingProject(false);
    }
  };

  const handleEditProject = (id: string, newName: string) => {
    if (newName.trim()) {
      const updatedProjects = projects.map(p => p.id === id ? { ...p, name: newName.trim() } : p);
      setProjects(updatedProjects);
      localStorage.setItem('projects', JSON.stringify(updatedProjects));
    }
    setEditingProjectId(null);
  };

  const handleDeleteProject = (id: string) => {
    const newProjects = projects.filter(p => p.id !== id);
    setProjects(newProjects);
    localStorage.setItem('projects', JSON.stringify(newProjects));
    if (activeProjectId === id && newProjects.length > 0) {
      setActiveProjectId(newProjects[0].id);
    }
  };

  return (
    <motion.div
      initial={false}
      animate={{ width: isCollapsed ? 80 : 260 }}
      className="h-screen bg-zinc-950 text-zinc-300 flex flex-col border-r border-zinc-800 relative z-20 shrink-0"
    >
      {/* Header */}
      <div className="h-16 flex items-center px-4 border-b border-zinc-800">
        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shrink-0">
          <CheckSquare className="w-5 h-5 text-white" />
        </div>
        {!isCollapsed && (
          <motion.span 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="ml-3 font-semibold text-white whitespace-nowrap"
          >
            KanbanFlow
          </motion.span>
        )}
      </div>

      {/* Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-20 bg-zinc-800 border border-zinc-700 text-zinc-300 rounded-full p-1 hover:bg-zinc-700 hover:text-white transition-colors z-30"
      >
        {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      {/* Navigation / Views */}
      <div className="flex-1 py-6 flex flex-col px-4 overflow-visible relative gap-3">
        <button
          onClick={() => setCurrentView('kanban')}
          className={`font-medium rounded-xl flex items-center transition-all shadow-lg ${
            currentView === 'kanban'
              ? 'bg-emerald-600 text-white shadow-emerald-900/40 scale-[1.02]'
              : 'bg-emerald-800/30 text-emerald-100 hover:bg-emerald-700/50 border border-emerald-500/10'
          } ${isCollapsed ? 'w-12 h-12 justify-center px-0 mx-auto' : 'w-full py-3 px-4'}`}
        >
          <LayoutDashboard className={`${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'} shrink-0`} />
          {!isCollapsed && <span className="ml-3 text-sm font-semibold">Task Cheaker</span>}
        </button>
        
        <button
          onClick={() => setCurrentView('calendar')}
          className={`font-medium rounded-xl flex items-center transition-all shadow-lg ${
            currentView === 'calendar'
              ? 'bg-emerald-600 text-white shadow-emerald-900/40 scale-[1.02]'
              : 'bg-emerald-800/30 text-emerald-100 hover:bg-emerald-700/50 border border-emerald-500/10'
          } ${isCollapsed ? 'w-12 h-12 justify-center px-0 mx-auto' : 'w-full py-3 px-4'}`}
        >
          <Calendar className={`${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'} shrink-0`} />
          {!isCollapsed && <span className="ml-3 text-sm font-semibold">Calendar</span>}
        </button>

        <button
          onClick={() => setCurrentView('customer')}
          className={`font-medium rounded-xl flex items-center transition-all shadow-lg ${
            currentView === 'customer'
              ? 'bg-emerald-600 text-white shadow-emerald-900/40 scale-[1.02]'
              : 'bg-emerald-800/30 text-emerald-100 hover:bg-emerald-700/50 border border-emerald-500/10'
          } ${isCollapsed ? 'w-12 h-12 justify-center px-0 mx-auto' : 'w-full py-3 px-4'}`}
        >
          <Users className={`${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'} shrink-0`} />
          {!isCollapsed && <span className="ml-3 text-sm font-semibold">Customer Management</span>}
        </button>

        <button
          onClick={() => setCurrentView('calculator')}
          className={`font-medium rounded-xl flex items-center transition-all shadow-lg ${
            currentView === 'calculator'
              ? 'bg-emerald-600 text-white shadow-emerald-900/40 scale-[1.02]'
              : 'bg-emerald-800/30 text-emerald-100 hover:bg-emerald-700/50 border border-emerald-500/10'
          } ${isCollapsed ? 'w-12 h-12 justify-center px-0 mx-auto' : 'w-full py-3 px-4'}`}
        >
          <Calculator className={`${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'} shrink-0`} />
          {!isCollapsed && <span className="ml-3 text-sm font-semibold">Profit Calculator</span>}
        </button>

        <button
          onClick={() => setCurrentView('store')}
          className={`font-medium rounded-xl flex items-center transition-all shadow-lg ${
            currentView === 'store'
              ? 'bg-emerald-600 text-white shadow-emerald-900/40 scale-[1.02]'
              : 'bg-emerald-800/30 text-emerald-100 hover:bg-emerald-700/50 border border-emerald-500/10'
          } ${isCollapsed ? 'w-12 h-12 justify-center px-0 mx-auto' : 'w-full py-3 px-4'}`}
        >
          <ShoppingBag className={`${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'} shrink-0`} />
          {!isCollapsed && <span className="ml-3 text-sm font-semibold">Product Store</span>}
        </button>

        <button
          onClick={() => setCurrentView('settings')}
          className={`font-medium rounded-xl flex items-center transition-all shadow-lg ${
            currentView === 'settings'
              ? 'bg-indigo-600 text-white shadow-indigo-900/40 scale-[1.02]'
              : 'bg-indigo-800/30 text-indigo-100 hover:bg-indigo-700/50 border border-indigo-500/10'
          } ${isCollapsed ? 'w-12 h-12 justify-center px-0 mx-auto' : 'w-full py-3 px-4'}`}
        >
          <Settings className={`${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'} shrink-0`} />
          {!isCollapsed && <span className="ml-3 text-sm font-semibold">Shop Settings</span>}
        </button>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-zinc-800">
        <button className="flex items-center h-10 px-3 w-full rounded-lg hover:bg-zinc-800/50 hover:text-white transition-colors text-zinc-400">
          <LogOut className="w-5 h-5 shrink-0" />
          {!isCollapsed && (
            <span className="ml-3 text-sm font-medium whitespace-nowrap">
              Log out
            </span>
          )}
        </button>
      </div>
    </motion.div>
  );
}
