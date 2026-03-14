'use client';

import { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Image from 'next/image';
import { Plus, MoreVertical, GripVertical, ArrowUp, ArrowRight, ArrowDown, Edit2, Trash2, Palette, Image as ImageIcon, X, Calendar, ExternalLink } from 'lucide-react';
import { Task, TaskStatus, TaskPriority } from '../types';
import EditorModal from './EditorModal';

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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [addingToColumn, setAddingToColumn] = useState<TaskStatus | null>(null);

  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const activeTasks = tasks.filter(t => t.projectId === activeProjectId);

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, ...updates } : t));
  };

  const startEdit = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
    setActiveMenuId(null);
  };

  const startAdd = (status: TaskStatus) => {
    setAddingToColumn(status);
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleSaveTask = (data: any) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
    } else if (addingToColumn) {
      const newTask: Task = {
        id: crypto.randomUUID(),
        ...data,
        status: addingToColumn,
        projectId: activeProjectId,
      };
      setTasks([...tasks, newTask]);
    }
    setEditingTask(null);
    setAddingToColumn(null);
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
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
    setEditingTask(null);
    setIsModalOpen(false);
  };

  return (
    <div className="flex-1 min-h-[800px] overflow-x-auto bg-zinc-50 p-6 relative">
      {activeMenuId && (
        <div className="fixed inset-0 z-40" onClick={() => setActiveMenuId(null)} />
      )}
      <div className="flex gap-6 h-full items-start min-w-max">
        {COLUMNS.map((column) => (
          <div
            key={column.id}
            className="w-80 flex flex-col max-h-full bg-zinc-100/50 rounded-xl border border-zinc-200 shadow-sm"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            {/* Column Header */}
            <div className="p-4 flex items-center justify-between border-b border-zinc-200/80 bg-[#030101] rounded-t-xl">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${column.color}`}>
                  {column.title}
                </span>
                <span className="text-sm font-medium text-white">
                  {activeTasks.filter((t) => t.status === column.id).length}
                </span>
              </div>
              <button 
                onClick={() => startAdd(column.id)}
                className="p-1 text-[#f7f7ff] hover:text-white hover:bg-zinc-800 rounded-md transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Task List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[150px]">
              <AnimatePresence mode="popLayout">
                {activeTasks
                  .filter((task) => task.status === column.id)
                  .map((task) => (
                    <motion.div
                      layout
                      layoutId={task.id}
                      key={task.id}
                      initial={{ opacity: 0, y: 20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                      whileHover={{ y: -2 }}
                      draggable
                      onDragStart={(e) => handleDragStart(e as any, task.id)}
                      onClick={() => startEdit(task)}
                      className={`${task.color || 'bg-white'} p-4 rounded-lg shadow-sm border border-zinc-200 cursor-grab active:cursor-grabbing hover:border-indigo-300 hover:shadow-md transition-all relative group`}
                    >
                        {task.imageUrl && (
                          <div className="mb-3 -mx-4 -mt-4 rounded-t-lg overflow-hidden relative h-32">
                            <Image 
                              src={task.imageUrl} 
                              alt={task.title} 
                              fill 
                              className="object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                        )}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="text-sm">{task.icon || '📝'}</span>
                              {task.priority && (
                                <div className={`inline-flex items-center gap-1 w-fit px-1.5 py-0.5 rounded text-[10px] font-medium border ${PRIORITY_CONFIG[task.priority].color}`}>
                                  {(() => {
                                    const Icon = PRIORITY_CONFIG[task.priority].icon;
                                    return <Icon className="w-3 h-3" />;
                                  })()}
                                  {PRIORITY_CONFIG[task.priority].label}
                                </div>
                              )}
                              {task.dueDate && (
                                <div className={`inline-flex items-center gap-1 w-fit px-1.5 py-0.5 rounded text-[10px] font-medium border ${
                                  task.dueDate < new Date() && task.status !== 'DONE'
                                    ? 'border-red-200 text-red-600 bg-red-50' 
                                    : 'border-zinc-200 text-zinc-600 bg-white'
                                }`}>
                                  <Calendar className="w-3 h-3" />
                                  {task.dueDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                </div>
                              )}
                              {task.tag && (
                                <div className="inline-flex items-center gap-1 w-fit px-1.5 py-0.5 rounded text-[10px] font-bold border border-indigo-100 bg-indigo-50 text-indigo-600 uppercase">
                                  {task.tag}
                                </div>
                              )}
                            </div>
                            <h4 className="font-medium text-zinc-900 text-sm leading-snug">
                              {task.title}
                            </h4>
                            {task.headline && (
                              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-tight">{task.headline}</p>
                            )}
                          </div>
                          <div className="relative">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveMenuId(activeMenuId === task.id ? null : task.id);
                              }}
                              className={`text-zinc-400 hover:text-zinc-700 transition-opacity p-0.5 rounded hover:bg-zinc-200/50 ${activeMenuId === task.id ? 'opacity-100 bg-zinc-200/50' : 'opacity-0 group-hover:opacity-100'}`}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            
                            {activeMenuId === task.id && (
                              <div className="absolute right-0 top-6 w-48 bg-white rounded-lg shadow-lg border border-zinc-200 py-1 z-50">
                                <button onClick={() => startEdit(task)} className="w-full text-left px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100 flex items-center gap-2">
                                  <Edit2 className="w-3.5 h-3.5" /> Edit
                                </button>
                                <div className="px-3 py-1.5 text-sm text-zinc-700 flex flex-col gap-1.5 border-t border-zinc-100 mt-1 pt-1.5">
                                  <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1">
                                    <Palette className="w-3.5 h-3.5" /> Color
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {TASK_COLORS.map(color => (
                                      <button
                                        key={color}
                                        onClick={(e) => { e.stopPropagation(); updateTask(task.id, { color }); setActiveMenuId(null); }}
                                        className={`w-5 h-5 rounded-full border border-zinc-200 ${color} hover:scale-110 transition-transform ${task.color === color ? 'ring-2 ring-indigo-400 ring-offset-1' : ''}`}
                                      />
                                    ))}
                                  </div>
                                </div>
                                <div className="border-t border-zinc-100 mt-1 pt-1">
                                  <button onClick={(e) => { e.stopPropagation(); deleteTask(task.id); setActiveMenuId(null); }} className="w-full text-left px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                                    <Trash2 className="w-3.5 h-3.5" /> Delete
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        {task.description && (
                          <p className="text-xs text-zinc-500 mt-2 line-clamp-2">
                            {task.description}
                          </p>
                        )}
                        {task.link && (
                          <div className="mt-2 flex items-center gap-1.5 text-indigo-500">
                            <ExternalLink className="w-3 h-3" />
                            <span className="text-[10px] font-bold truncate">{task.linkText || task.link}</span>
                          </div>
                        )}
                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex -space-x-2">
                            <div className="w-6 h-6 rounded-full bg-indigo-100 border-2 border-white flex items-center justify-center text-[10px] font-medium text-indigo-700">
                              JD
                            </div>
                          </div>
                          <GripVertical className="w-4 h-4 text-zinc-300 opacity-0 group-hover:opacity-100" />
                        </div>
                    </motion.div>
                  ))}
              </AnimatePresence>
            </div>
          </div>
        ))}
      </div>

      {/* Editor Modal */}
      <EditorModal
        key={editingTask ? `edit-${editingTask.id}` : (isModalOpen ? 'new-task' : 'none')}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
          setAddingToColumn(null);
        }}
        onSave={handleSaveTask}
        onDelete={editingTask ? () => deleteTask(editingTask.id) : undefined}
        initialData={editingTask}
        type="task"
      />
    </div>
  );
}
