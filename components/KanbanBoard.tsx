'use client';

import { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Image from 'next/image';
import { Plus, MoreVertical, GripVertical, ArrowUp, ArrowRight, ArrowDown, Edit2, Trash2, Palette, Image as ImageIcon, X, Calendar, ExternalLink, Check } from 'lucide-react';
import { Task, TaskStatus, TaskPriority } from '../types';

const TASK_COLORS = [
  'bg-white',
  'bg-red-50',
  'bg-orange-50',
  'bg-amber-50',
  'bg-green-50',
  'bg-blue-50',
  'bg-indigo-50',
  'bg-purple-50',
  'bg-pink-50'
];

const PRIORITY_CONFIG = {
  HIGH: { icon: ArrowUp, color: 'text-red-600 bg-red-50 border-red-200', label: 'High' },
  MEDIUM: { icon: ArrowRight, color: 'text-amber-600 bg-amber-50 border-amber-200', label: 'Medium' },
  LOW: { icon: ArrowDown, color: 'text-emerald-600 bg-emerald-50 border-emerald-200', label: 'Low' },
};

const COLUMNS: { id: TaskStatus; title: string; color: string }[] = [
  { id: 'TODO', title: 'TO DO', color: 'bg-slate-200 text-slate-700 border-slate-300' },
  { id: 'DOING', title: 'Doing', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { id: 'REVIEW', title: 'IN REVIEW', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  { id: 'DONE', title: 'DONE', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
];

const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Research competitors', description: 'Analyze top 3 competitors in the market.', status: 'TODO', priority: 'HIGH', projectId: '1', dueDate: new Date('2026-03-15'), icon: '🔍' },
  { id: '2', title: 'Design wireframes', description: 'Create low-fidelity wireframes for the dashboard.', status: 'DOING', priority: 'MEDIUM', projectId: '1', dueDate: new Date('2026-03-20'), icon: '🎨' },
  { id: '3', title: 'Review API docs', description: 'Check the new endpoints for user authentication.', status: 'REVIEW', priority: 'LOW', projectId: '1', icon: '📖' },
  { id: '4', title: 'Setup project repo', description: 'Initialize Next.js project with Tailwind CSS.', status: 'DONE', priority: 'HIGH', projectId: '1', icon: '⚙️' },
];

interface KanbanBoardProps {
  activeProjectId: string;
}

export default function KanbanBoard({ activeProjectId }: KanbanBoardProps) {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [inlineEditingId, setInlineEditingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingTaskId, setUploadingTaskId] = useState<string | null>(null);

  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const activeTasks = tasks.filter(t => t.projectId === activeProjectId);

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, ...updates } : t));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, taskId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      updateTask(taskId, { imageUrl: reader.result as string });
      setUploadingTaskId(null);
    };
    reader.readAsDataURL(file);
  };

  const triggerImageUpload = (taskId: string) => {
    setUploadingTaskId(taskId);
    fileInputRef.current?.click();
  };

  const startEdit = (task: Task) => {
    setInlineEditingId(task.id);
    setActiveMenuId(null);
  };

  const startAdd = (status: TaskStatus) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: '',
      description: '',
      status: status,
      projectId: activeProjectId,
      priority: 'MEDIUM',
    };
    setTasks([...tasks, newTask]);
    setInlineEditingId(newTask.id);
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    if (inlineEditingId === taskId) return; // Prevent drag while editing
    e.dataTransfer.setData('taskId', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (!taskId) return;

    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, status } : task
      )
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
    if (inlineEditingId === taskId) setInlineEditingId(null);
  };

  return (
    <div className="flex-1 min-h-screen bg-zinc-50 p-4 md:p-6 relative overflow-hidden">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*"
        onChange={(e) => uploadingTaskId && handleImageUpload(e, uploadingTaskId)}
      />
      
      {activeMenuId && (
        <div className="fixed inset-0 z-40" onClick={() => setActiveMenuId(null)} />
      )}
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 h-full items-start w-full">
        {COLUMNS.map((column) => (
          <div
            key={column.id}
            className="flex flex-col max-h-[calc(100vh-120px)] bg-zinc-100/80 rounded-2xl border border-zinc-200 shadow-sm min-w-0"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            {/* Column Header */}
            <div 
              className="p-4 flex items-center justify-between border-b border-zinc-200/80 rounded-t-2xl sticky top-0 z-10"
              style={{ backgroundColor: '#534853' }}
            >
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full border uppercase tracking-wider bg-white/10 text-white border-white/20">
                  {column.title}
                </span>
                <span className="text-xs font-bold text-zinc-300">
                  {activeTasks.filter((t) => t.status === column.id).length}
                </span>
              </div>
              <button 
                onClick={() => startAdd(column.id)}
                className="p-1.5 rounded-lg transition-colors text-zinc-300 hover:text-white hover:bg-white/10"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Task List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4 min-h-[200px] scrollbar-hide">
              <AnimatePresence mode="popLayout">
                {activeTasks
                  .filter((task) => task.status === column.id)
                  .map((task) => (
                    <motion.div
                      layout
                      layoutId={task.id}
                      key={task.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      whileHover={inlineEditingId !== task.id ? { y: -4, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' } : {}}
                      draggable={inlineEditingId !== task.id}
                      onDragStart={(e) => handleDragStart(e as any, task.id)}
                      onClick={() => inlineEditingId !== task.id && setInlineEditingId(task.id)}
                      className={`${task.color || 'bg-white'} p-4 rounded-2xl shadow-sm border border-zinc-200 ${inlineEditingId !== task.id ? 'cursor-grab active:cursor-grabbing hover:border-indigo-300' : 'cursor-default ring-2 ring-indigo-500 border-transparent'} transition-all relative group`}
                    >
                        {/* Image Section */}
                        {(task.imageUrl || inlineEditingId === task.id) && (
                          <div className={`mb-3 -mx-4 -mt-4 rounded-t-2xl overflow-hidden relative ${task.imageUrl ? 'h-48' : 'h-12 bg-zinc-50 border-b border-zinc-100 flex items-center justify-center'}`}>
                            {task.imageUrl ? (
                              <>
                                <Image 
                                  src={task.imageUrl} 
                                  alt={task.title} 
                                  fill 
                                  className="object-cover"
                                  referrerPolicy="no-referrer"
                                />
                                {inlineEditingId === task.id && (
                                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); triggerImageUpload(task.id); }}
                                      className="bg-white/20 backdrop-blur-md text-white p-2 rounded-full hover:bg-white/40 transition-colors"
                                    >
                                      <ImageIcon className="w-5 h-5" />
                                    </button>
                                  </div>
                                )}
                              </>
                            ) : (
                              <button 
                                onClick={(e) => { e.stopPropagation(); triggerImageUpload(task.id); }}
                                className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-indigo-600 transition-colors"
                              >
                                <ImageIcon className="w-3 h-3" /> Add Image
                              </button>
                            )}
                          </div>
                        )}

                        <div className="flex flex-col gap-2">
                          {/* Title & Actions */}
                          <div className="flex items-start justify-between gap-2">
                            {inlineEditingId === task.id ? (
                              <input
                                autoFocus
                                value={task.title}
                                onChange={(e) => updateTask(task.id, { title: e.target.value })}
                                onKeyDown={(e) => e.key === 'Enter' && setInlineEditingId(null)}
                                onClick={(e) => e.stopPropagation()}
                                placeholder="Task title..."
                                className="w-full bg-transparent font-bold text-zinc-900 text-sm leading-snug outline-none border-b border-indigo-200 pb-1"
                              />
                            ) : (
                              <h4 className="font-bold text-zinc-900 text-sm leading-snug group-hover:text-indigo-600 transition-colors">
                                {task.title || <span className="text-zinc-300 italic">Untitled Task</span>}
                              </h4>
                            )}

                            <div className="flex items-center gap-1">
                              {inlineEditingId === task.id ? (
                                <button 
                                  onClick={(e) => { e.stopPropagation(); setInlineEditingId(null); }}
                                  className="p-1 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                  title="Save"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                              ) : (
                                <>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
                                    className="p-1 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); setInlineEditingId(task.id); }}
                                    className="p-1 text-zinc-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Description */}
                          {inlineEditingId === task.id ? (
                            <textarea
                              value={task.description || ''}
                              onChange={(e) => updateTask(task.id, { description: e.target.value })}
                              onClick={(e) => e.stopPropagation()}
                              placeholder="Add description..."
                              rows={3}
                              className="w-full bg-transparent text-xs text-zinc-500 outline-none resize-none border-b border-zinc-100 pb-1 scrollbar-hide"
                            />
                          ) : (
                            task.description && (
                              <p className="text-xs text-zinc-500 line-clamp-3 leading-relaxed">
                                {task.description}
                              </p>
                            )
                          )}

                          {/* Metadata Badges */}
                          <div className="flex flex-wrap items-stretch gap-3 mt-1">
                            {inlineEditingId === task.id ? (
                              <>
                                {/* Priority Selector */}
                                <div className="flex flex-col gap-1 flex-1 min-w-[80px]">
                                  <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-tighter">Priority</span>
                                  <select
                                    value={task.priority}
                                    onChange={(e) => updateTask(task.id, { priority: e.target.value as TaskPriority })}
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-[10px] font-bold uppercase tracking-wider border border-zinc-200 rounded-lg px-2 py-1.5 bg-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer transition-all w-full"
                                  >
                                    <option value="HIGH">High</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="LOW">Low</option>
                                  </select>
                                </div>

                                {/* Due Date Selector */}
                                <div className="flex flex-col gap-1 flex-1 min-w-[100px]">
                                  <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-tighter">Due Date</span>
                                  <div className="flex items-center gap-2 border border-zinc-200 rounded-lg px-2 py-1.5 bg-white focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
                                    <Calendar className="w-3 h-3 text-zinc-400" />
                                    <input
                                      type="date"
                                      value={task.dueDate ? task.dueDate.toISOString().split('T')[0] : ''}
                                      onChange={(e) => updateTask(task.id, { dueDate: e.target.value ? new Date(e.target.value) : undefined })}
                                      onClick={(e) => e.stopPropagation()}
                                      className="text-[10px] font-bold uppercase tracking-wider bg-transparent outline-none cursor-pointer w-full"
                                    />
                                  </div>
                                </div>
                              </>
                            ) : (
                              <>
                                {task.priority && (
                                  <div className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${PRIORITY_CONFIG[task.priority].color}`}>
                                    {(() => {
                                      const Icon = PRIORITY_CONFIG[task.priority].icon;
                                      return <Icon className="w-2.5 h-2.5" />;
                                    })()}
                                    {PRIORITY_CONFIG[task.priority].label}
                                  </div>
                                )}
                                {task.dueDate && (
                                  <div className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${
                                    task.dueDate < new Date() && task.status !== 'DONE'
                                      ? 'border-red-200 text-red-600 bg-red-50' 
                                      : 'border-zinc-200 text-zinc-600 bg-white'
                                  }`}>
                                    <Calendar className="w-2.5 h-2.5" />
                                    {task.dueDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                  </div>
                                )}
                              </>
                            )}
                          </div>

                          {/* Footer */}
                          <div className="mt-2 flex items-center justify-between pt-3 border-t border-zinc-100">
                            <div className="flex items-center gap-2">
                              {inlineEditingId === task.id ? (
                                <button
                                  onClick={(e) => { e.stopPropagation(); setInlineEditingId(null); }}
                                  className="flex items-center gap-1.5 px-3 py-1 bg-indigo-600 text-white rounded-lg text-[10px] font-bold hover:bg-indigo-700 transition-colors shadow-sm"
                                >
                                  <Check className="w-3 h-3" /> Save Changes
                                </button>
                              ) : (
                                <div className="flex -space-x-1.5">
                                  <div className="w-6 h-6 rounded-full bg-indigo-100 border-2 border-white flex items-center justify-center text-[9px] font-black text-indigo-700">
                                    JD
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {inlineEditingId === task.id && (
                                <div className="flex gap-1 mr-2">
                                  {TASK_COLORS.slice(0, 5).map(color => (
                                    <button
                                      key={color}
                                      onClick={(e) => { e.stopPropagation(); updateTask(task.id, { color }); }}
                                      className={`w-3.5 h-3.5 rounded-full border border-zinc-200 ${color} ${task.color === color ? 'ring-1 ring-indigo-400 ring-offset-1' : ''}`}
                                    />
                                  ))}
                                </div>
                              )}
                              <GripVertical className="w-4 h-4 text-zinc-300" />
                            </div>
                          </div>
                        </div>
                    </motion.div>
                  ))}
              </AnimatePresence>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
