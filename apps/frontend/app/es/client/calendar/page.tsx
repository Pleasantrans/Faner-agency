'use client';

import { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Edit, Trash2 } from 'lucide-react';

interface ContentItem {
  id: string;
  date: Date;
  title: string;
  platform: string;
  status: 'scheduled' | 'published' | 'draft';
  color: string;
}

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Mock content items
  const contentItems: ContentItem[] = [
    { id: '1', date: new Date(2024, 11, 10), title: 'TikTok: Holiday Gift Guide', platform: 'TikTok', status: 'scheduled', color: 'bg-purple-500' },
    { id: '2', date: new Date(2024, 11, 10), title: 'Instagram: Product Showcase', platform: 'Instagram', status: 'scheduled', color: 'bg-pink-500' },
    { id: '3', date: new Date(2024, 11, 12), title: 'Facebook: Customer Story', platform: 'Facebook', status: 'published', color: 'bg-blue-500' },
    { id: '4', date: new Date(2024, 11, 15), title: 'Email: Weekly Newsletter', platform: 'Email', status: 'draft', color: 'bg-yellow-500' },
  ];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek };
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentMonth);

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const getContentForDate = (day: number) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    return contentItems.filter(item => 
      item.date.getDate() === day &&
      item.date.getMonth() === date.getMonth() &&
      item.date.getFullYear() === date.getFullYear()
    );
  };

  const monthNames = ['Janvye', 'Fevriye', 'Mas', 'Avril', 'Me', 'Jen', 'Jiyè', 'Out', 'Septanm', 'Oktòb', 'Novanm', 'Desanm'];
  const dayNames = ['Dim', 'Len', 'Mad', 'Mèk', 'Jed', 'Van', 'Sam'];

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50 flex items-center gap-2">
          <CalendarIcon className="w-6 h-6 text-blue-400" />
          Kalandriye Kontni
        </h1>
        <p className="text-sm text-slate-400 mt-1">Planifye ak jere kontni ou nan yon sèl kote</p>
      </div>

      {/* Calendar Controls */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={previousMonth}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-xl font-semibold text-slate-50 min-w-[180px] text-center">
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </h2>
          <button
            onClick={nextMonth}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <button className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-400 transition-colors flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Ajoute Kontni
        </button>
      </div>

      {/* Legend */}
      <div className="mb-4 flex items-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-emerald-500"></div>
          <span className="text-slate-400">Pwogram</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-blue-500"></div>
          <span className="text-slate-400">Pibliye</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-yellow-500"></div>
          <span className="text-slate-400">Draft</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
        {/* Day Headers */}
        <div className="grid grid-cols-7 bg-slate-900/50 border-b border-slate-800">
          {dayNames.map((day) => (
            <div
              key={day}
              className="p-3 text-center text-xs font-semibold text-slate-400 uppercase tracking-wide"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7">
          {/* Empty cells for days before month starts */}
          {Array.from({ length: startingDayOfWeek }).map((_, index) => (
            <div key={`empty-${index}`} className="min-h-[120px] border-b border-r border-slate-800 bg-slate-950/50"></div>
          ))}

          {/* Days of the month */}
          {Array.from({ length: daysInMonth }).map((_, index) => {
            const day = index + 1;
            const content = getContentForDate(day);
            const isToday = new Date().getDate() === day &&
              new Date().getMonth() === currentMonth.getMonth() &&
              new Date().getFullYear() === currentMonth.getFullYear();

            return (
              <div
                key={day}
                className={`min-h-[120px] border-b border-r border-slate-800 p-2 hover:bg-slate-900/50 transition-colors cursor-pointer ${
                  isToday ? 'bg-blue-500/5 border-blue-500/30' : ''
                }`}
                onClick={() => setSelectedDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day))}
              >
                <div className={`text-sm font-semibold mb-2 ${
                  isToday ? 'text-blue-400' : 'text-slate-300'
                }`}>
                  {day}
                </div>

                <div className="space-y-1">
                  {content.map((item) => (
                    <div
                      key={item.id}
                      className={`${item.color} bg-opacity-20 border border-current rounded px-2 py-1 text-xs text-white truncate`}
                      title={item.title}
                    >
                      <div className="flex items-center gap-1">
                        <div className={`w-2 h-2 rounded-full ${item.color}`}></div>
                        <span className="truncate">{item.title}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Empty cells to complete the last row */}
          {Array.from({ length: (7 - ((startingDayOfWeek + daysInMonth) % 7)) % 7 }).map((_, index) => (
            <div key={`empty-end-${index}`} className="min-h-[120px] border-b border-r border-slate-800 bg-slate-950/50"></div>
          ))}
        </div>
      </div>

      {/* Selected Date Details (if any) */}
      {selectedDate && (
        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h3 className="text-lg font-semibold text-slate-50 mb-4">
            {monthNames[selectedDate.getMonth()]} {selectedDate.getDate()}, {selectedDate.getFullYear()}
          </h3>

          {getContentForDate(selectedDate.getDate()).length === 0 ? (
            <p className="text-sm text-slate-400">Pa gen kontni pwogram pou jou sa a</p>
          ) : (
            <div className="space-y-3">
              {getContentForDate(selectedDate.getDate()).map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                    <div>
                      <p className="text-sm font-medium text-slate-50">{item.title}</p>
                      <p className="text-xs text-slate-400">{item.platform} • {item.status}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-blue-400 hover:bg-slate-700 transition-colors">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-red-400 hover:bg-slate-700 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

