'use client';

import { useState } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays,
  parseISO,
  isToday
} from 'date-fns';
import { bn } from 'date-fns/locale';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  X, 
  Edit2, 
  Trash2, 
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  MoreHorizontal,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CalendarEvent } from '../types';

interface CalendarViewProps {
  activeProjectId: string;
}

const EVENT_COLORS = [
  'bg-blue-500',
  'bg-emerald-500',
  'bg-indigo-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-amber-500',
  'bg-red-500'
];

export default function CalendarView({ activeProjectId }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  
  // Form state
  const [eventTitle, setEventTitle] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventColor, setEventColor] = useState(EVENT_COLORS[0]);

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const today = () => setCurrentDate(new Date());

  const openAddModal = (date: Date) => {
    setSelectedDate(date);
    setEditingEvent(null);
    setEventTitle('');
    setEventDescription('');
    setEventColor(EVENT_COLORS[0]);
    setIsModalOpen(true);
  };

  const openEditModal = (e: React.MouseEvent, event: CalendarEvent) => {
    e.stopPropagation();
    setSelectedDate(parseISO(event.date));
    setEditingEvent(event);
    setEventTitle(event.title);
    setEventDescription(event.description || '');
    setEventColor(event.color || EVENT_COLORS[0]);
    setIsModalOpen(true);
  };

  const saveEvent = () => {
    if (!eventTitle.trim() || !selectedDate) return;

    if (editingEvent) {
      setEvents(events.map(ev => 
        ev.id === editingEvent.id 
          ? { ...ev, title: eventTitle, description: eventDescription, color: eventColor }
          : ev
      ));
    } else {
      const newEvent: CalendarEvent = {
        id: crypto.randomUUID(),
        title: eventTitle,
        description: eventDescription,
        date: format(selectedDate, 'yyyy-MM-dd'),
        color: eventColor,
        projectId: activeProjectId
      };
      setEvents([...events, newEvent]);
    }
    setIsModalOpen(false);
  };

  const deleteEvent = (id: string) => {
    setEvents(events.filter(ev => ev.id !== id));
    setIsModalOpen(false);
  };

  const renderHeader = () => {
    return (
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-100">
            <CalendarIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-2xl font-semibold text-zinc-900 tracking-tight">
              {format(currentDate, 'MMMM yyyy')}
              <span className="ml-2 text-indigo-600/50 text-lg font-medium">
                ({format(currentDate, 'MMMM', { locale: bn })})
              </span>
            </div>
            <p className="text-zinc-500 text-sm font-normal">আপনার শিডিউল এবং ইভেন্টগুলো পরিচালনা করুন।</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-1.5 rounded-2xl border border-zinc-200 shadow-sm">
          <button 
            onClick={today}
            className="px-4 py-2 text-xs font-bold uppercase tracking-widest text-zinc-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
          >
            আজ (Today)
          </button>
          <div className="w-px h-4 bg-zinc-200" />
          <div className="flex items-center gap-1">
            <button 
              onClick={prevMonth}
              className="p-2 text-zinc-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={nextMonth}
              className="p-2 text-zinc-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const days = [];
    const startDate = startOfWeek(currentDate);
    const dayNames = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'];

    for (let i = 0; i < 7; i++) {
      days.push(
        <div key={i} className="text-center py-3">
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest block mb-0.5">
            {format(addDays(startDate, i), 'EEE')}
          </span>
          <span className="text-xs font-medium text-zinc-600">
            {dayNames[i]}
          </span>
        </div>
      );
    }
    return <div className="grid grid-cols-7 border-b border-zinc-100 bg-zinc-50/50">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const activeEvents = events.filter(e => e.projectId === activeProjectId);

    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = '';

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, 'd');
        const cloneDay = day;
        const dateStr = format(day, 'yyyy-MM-dd');
        const dayEvents = activeEvents.filter(e => e.date === dateStr);
        const isCurrentMonth = isSameMonth(day, monthStart);
        const isSelectedToday = isToday(day);

        days.push(
          <motion.div
            key={day.toString()}
            whileHover={{ y: -2 }}
            className={`min-h-[140px] border-b border-r border-zinc-100 p-3 relative group transition-all ${
              !isCurrentMonth
                ? 'bg-zinc-50/30 text-zinc-300'
                : isSelectedToday
                ? 'bg-indigo-50/20'
                : 'bg-white hover:bg-zinc-50/50'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <span className={`w-7 h-7 flex items-center justify-center rounded-lg text-sm font-semibold transition-all ${
                isSelectedToday 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' 
                  : isCurrentMonth ? 'text-zinc-700' : 'text-zinc-300'
              }`}>
                {formattedDate}
              </span>
              <button
                onClick={() => openAddModal(cloneDay)}
                className="p-1.5 text-zinc-300 opacity-0 group-hover:opacity-100 hover:text-indigo-600 hover:bg-white rounded-lg shadow-sm border border-transparent hover:border-zinc-100 transition-all"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-1.5 max-h-[90px] overflow-y-auto no-scrollbar">
              {dayEvents.map((evt) => (
                <motion.div
                  key={evt.id}
                  layoutId={evt.id}
                  onClick={(e) => openEditModal(e, evt)}
                  className={`group/event relative pl-2 pr-2 py-1.5 rounded-lg cursor-pointer hover:brightness-95 transition-all border border-black/5 shadow-sm overflow-hidden ${evt.color || 'bg-indigo-500'}`}
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-black/20" />
                  <p className="text-[10px] font-semibold text-white truncate leading-tight">
                    {evt.title}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div className="flex-1 flex flex-col border-l border-t border-zinc-100 bg-white rounded-3xl overflow-hidden shadow-xl shadow-zinc-200/50">{rows}</div>;
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-zinc-50 p-6 overflow-hidden">
      {renderHeader()}
      
      <div className="flex-1 flex flex-col lg:flex-row gap-8 overflow-hidden">
        {/* Calendar Grid */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 flex flex-col bg-white rounded-[32px] shadow-xl shadow-zinc-200/50 border border-zinc-100 overflow-hidden">
            {renderDays()}
            <div className="flex-1 overflow-y-auto no-scrollbar">
              {renderCells()}
            </div>
          </div>
        </div>

        {/* Sidebar: Today's Agenda */}
        <div className="hidden xl:flex w-80 flex-col gap-6">
          <div className="bg-white p-6 rounded-[32px] border border-zinc-100 shadow-xl shadow-zinc-200/50 flex flex-col h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-semibold text-zinc-900">আজকের সূচি</h3>
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                <Clock className="w-4 h-4" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar space-y-4">
              {events.filter(e => isToday(parseISO(e.date)) && e.projectId === activeProjectId).length > 0 ? (
                events.filter(e => isToday(parseISO(e.date)) && e.projectId === activeProjectId).map(event => (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={event.id} 
                    className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 hover:border-indigo-200 transition-all group cursor-pointer"
                    onClick={(e) => openEditModal(e as any, event)}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-2 h-2 rounded-full ${event.color || 'bg-indigo-500'}`} />
                      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest">ইভেন্ট</span>
                    </div>
                    <h4 className="text-sm font-semibold text-zinc-900 mb-1 group-hover:text-indigo-600 transition-colors">{event.title}</h4>
                    {event.description && (
                      <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">{event.description}</p>
                    )}
                  </motion.div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center p-6">
                  <div className="w-12 h-12 bg-zinc-50 rounded-2xl flex items-center justify-center mb-4 text-zinc-300">
                    <CalendarIcon className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-zinc-400">আজ কোনো ইভেন্ট নেই</p>
                  <p className="text-[10px] text-zinc-300 mt-1">নতুন ইভেন্ট যোগ করতে ক্যালেন্ডারে ক্লিক করুন।</p>
                </div>
              )}
            </div>

            <button 
              onClick={() => openAddModal(new Date())}
              className="mt-6 w-full py-3.5 bg-zinc-900 text-white rounded-xl text-xs font-semibold uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              নতুন ইভেন্ট
            </button>
          </div>
        </div>
      </div>

      {/* Event Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-zinc-900/60 backdrop-blur-md" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden relative z-10 border border-white/20"
            >
              <div className="flex items-center justify-between p-6 border-b border-zinc-100">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${editingEvent ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'}`}>
                    {editingEvent ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-900">
                    {editingEvent ? 'ইভেন্ট এডিট করুন' : 'নতুন ইভেন্ট'}
                  </h3>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-8 flex flex-col gap-6">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">তারিখ (Date)</label>
                  <div className="text-sm font-semibold text-zinc-900 bg-zinc-50 px-4 py-3 rounded-xl border border-zinc-100 flex items-center gap-3">
                    <CalendarIcon className="w-4 h-4 text-indigo-500" />
                    {selectedDate && format(selectedDate, 'MMMM d, yyyy')}
                  </div>
                </div>
                
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">শিরোনাম (Title)</label>
                  <input
                    autoFocus
                    type="text"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    placeholder="ইভেন্টের নাম লিখুন..."
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-semibold"
                  />
                </div>
                
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">বিস্তারিত (Description)</label>
                  <textarea
                    value={eventDescription}
                    onChange={(e) => setEventDescription(e.target.value)}
                    placeholder="বিস্তারিত কিছু থাকলে লিখুন..."
                    rows={3}
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none font-normal"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-3">রঙ (Color)</label>
                  <div className="flex items-center gap-3">
                    {EVENT_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => setEventColor(color)}
                        className={`w-8 h-8 rounded-xl ${color} transition-all hover:scale-110 shadow-sm relative ${eventColor === color ? 'ring-4 ring-indigo-100 scale-110' : ''}`}
                      >
                        {eventColor === color && <div className="absolute inset-0 flex items-center justify-center text-white"><Plus className="w-4 h-4 rotate-45" /></div>}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-6 border-t border-zinc-100 bg-zinc-50/50">
                {editingEvent ? (
                  <button 
                    onClick={() => deleteEvent(editingEvent.id)}
                    className="text-xs font-semibold uppercase tracking-widest text-rose-500 hover:text-rose-600 flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-rose-50 transition-all"
                  >
                    <Trash2 className="w-4 h-4" /> মুছে ফেলুন
                  </button>
                ) : (
                  <div />
                )}
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-3 text-xs font-semibold uppercase tracking-widest text-zinc-500 hover:text-zinc-700 transition-all"
                  >
                    বাতিল
                  </button>
                  <button 
                    onClick={saveEvent}
                    disabled={!eventTitle.trim()}
                    className="px-8 py-3 bg-zinc-900 text-white rounded-xl text-xs font-semibold uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                  >
                    সেভ করুন
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
