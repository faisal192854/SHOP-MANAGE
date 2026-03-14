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
import { enUS } from 'date-fns/locale';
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
  Search,
  Check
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
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 bg-white">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-blue-600" />
            <span className="text-xl font-medium text-zinc-700">Calendar</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={today}
              className="px-4 py-1.5 text-sm font-medium text-zinc-700 border border-zinc-300 rounded hover:bg-zinc-50 transition-colors"
            >
              Today
            </button>
            <div className="flex items-center gap-1">
              <button 
                onClick={prevMonth}
                className="p-2 text-zinc-600 hover:bg-zinc-100 rounded-full transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={nextMonth}
                className="p-2 text-zinc-600 hover:bg-zinc-100 rounded-full transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <h2 className="text-xl font-medium text-zinc-800">
              {format(currentDate, 'MMMM yyyy')}
            </h2>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => openAddModal(new Date())}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 rounded-full shadow-sm hover:shadow-md transition-all text-sm font-medium text-zinc-700"
          >
            <Plus className="w-5 h-5 text-blue-600" />
            <span>Create</span>
          </button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const days = [];
    const startDate = startOfWeek(currentDate, { weekStartsOn: 6 });
    const dayColors = [
      'bg-purple-50 text-purple-700 border-purple-100', // Sat
      'bg-red-50 text-red-700 border-red-100',       // Sun
      'bg-orange-50 text-orange-700 border-orange-100', // Mon
      'bg-amber-50 text-amber-700 border-amber-100',  // Tue
      'bg-emerald-50 text-emerald-700 border-emerald-100', // Wed
      'bg-blue-50 text-blue-700 border-blue-100',   // Thu
      'bg-indigo-50 text-indigo-700 border-indigo-100' // Fri
    ];

    for (let i = 0; i < 7; i++) {
      days.push(
        <div key={i} className={`text-center py-2 border-r last:border-r-0 ${dayColors[i]}`}>
          <span className="text-[11px] font-bold uppercase tracking-widest">
            {format(addDays(startDate, i), 'EEE')}
          </span>
        </div>
      );
    }
    return <div className="grid grid-cols-7 border-b border-zinc-200">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 6 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 6 });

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
          <div
            key={day.toString()}
            className={`min-h-[160px] border-b border-r border-zinc-200 p-1 relative group transition-all ${
              !isCurrentMonth
                ? 'bg-zinc-50/50 text-zinc-400'
                : 'bg-white hover:bg-zinc-50/30'
            }`}
          >
            <div className="flex flex-col items-center mb-1">
              <span className={`w-12 h-12 flex items-center justify-center rounded-full text-xl font-bold transition-all mt-1 ${
                isSelectedToday 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' 
                  : isCurrentMonth ? 'text-zinc-800' : 'text-zinc-300'
              }`}>
                {formattedDate}
              </span>
            </div>
            
            <div className="space-y-0.5 overflow-y-auto no-scrollbar max-h-[100px]">
              {dayEvents.map((evt) => (
                <div
                  key={evt.id}
                  onClick={(e) => openEditModal(e, evt)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium text-white truncate cursor-pointer hover:brightness-90 transition-all ${evt.color || 'bg-blue-500'}`}
                >
                  {evt.title}
                </div>
              ))}
            </div>
            
            <button
              onClick={() => openAddModal(cloneDay)}
              className="absolute inset-0 w-full h-full opacity-0 z-0"
            />
          </div>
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
    return <div className="flex-1 flex flex-col border-l border-zinc-200 bg-white">{rows}</div>;
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-white overflow-hidden">
      {renderHeader()}
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
          {renderDays()}
          <div className="flex-1 overflow-y-auto no-scrollbar">
            {renderCells()}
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
                    {editingEvent ? 'Edit Event' : 'New Event'}
                  </h3>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-full transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-8 flex flex-col gap-6">
                <div>
                  <label className="block text-xs font-medium text-zinc-500 mb-2">Date</label>
                  <div className="text-sm font-medium text-zinc-900 bg-zinc-50 px-4 py-2.5 rounded border border-zinc-200 flex items-center gap-3">
                    <CalendarIcon className="w-4 h-4 text-blue-500" />
                    {selectedDate && format(selectedDate, 'MMMM d, yyyy')}
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-zinc-500 mb-2">Title</label>
                  <input
                    autoFocus
                    type="text"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    placeholder="Add title"
                    className="w-full px-4 py-2.5 bg-white border-b-2 border-zinc-200 focus:border-blue-500 outline-none transition-all text-sm"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-zinc-500 mb-2">Description</label>
                  <textarea
                    value={eventDescription}
                    onChange={(e) => setEventDescription(e.target.value)}
                    placeholder="Add description"
                    rows={3}
                    className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-500 mb-3">Color</label>
                  <div className="flex items-center gap-3">
                    {EVENT_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => setEventColor(color)}
                        className={`w-6 h-6 rounded-full ${color} transition-all hover:scale-110 relative ${eventColor === color ? 'ring-2 ring-offset-2 ring-blue-500' : ''}`}
                      >
                        {eventColor === color && <Check className="w-3 h-3 text-white absolute inset-0 m-auto" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-6 border-t border-zinc-100">
                {editingEvent ? (
                  <button 
                    onClick={() => deleteEvent(editingEvent.id)}
                    className="text-sm font-medium text-red-600 hover:text-red-700 flex items-center gap-2 px-3 py-1.5 rounded hover:bg-red-50 transition-all"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                ) : (
                  <div />
                )}
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-800 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={saveEvent}
                    disabled={!eventTitle.trim()}
                    className="px-6 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Save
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
