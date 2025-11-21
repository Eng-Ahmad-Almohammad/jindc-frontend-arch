'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import Tippy from '@tippyjs/react';
import 'tippy.js/dist/tippy.css';
import 'tippy.js/animations/scale.css';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@jindc/ui/components/dialog';

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  description: string;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
}

export default function CalendarWithEvents() {
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(
    null
  );
  const [eventsList, setEventsList] = useState<CalendarEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const calendarRef = useRef<FullCalendar>(null);

  // Color palette for events - each event gets a unique color
  const eventColors = useMemo(
    () => [
      {
        backgroundColor: 'var(--color-neutral-aqua)',
        borderColor: 'var(--color-neutral-aqua)',
        textColor: 'var(--color-neutral-white)',
      }, // yellow-600
      {
        backgroundColor: 'var(--color-brand-blue)',
        borderColor: 'var(--color-brand-blue)',
        textColor: 'var(--color-neutral-white)',
      }, // pink-400
      {
        backgroundColor: 'var(--color-brand-steel)',
        borderColor: 'var(--color-brand-steel)',
        textColor: 'var(--color-neutral-white)',
      }, // red-500
      {
        backgroundColor: 'var(--color-brand-navy)',
        borderColor: 'var(--color-brand-navy)',
        textColor: 'var(--color-neutral-white)',
      }, // blue-500
      {
        backgroundColor: '#10b981',
        borderColor: '#059669',
        textColor: '#ffffff',
      }, // green-500
      {
        backgroundColor: '#8b5cf6',
        borderColor: '#7c3aed',
        textColor: '#ffffff',
      }, // purple-500
      {
        backgroundColor: '#f59e0b',
        borderColor: '#d97706',
        textColor: '#ffffff',
      }, // amber-500
      {
        backgroundColor: '#06b6d4',
        borderColor: '#0891b2',
        textColor: '#ffffff',
      }, // cyan-500
    ],
    []
  );

  const events = useMemo(
    () => [
      {
        id: '1',
        title: 'Fall Harvest Festival',
        date: '2025-11-12',
        description: 'تفاصيل الحدث 1',
        ...eventColors[0],
      },
      {
        id: '2',
        title: 'Event 2',
        date: '2025-11-12',
        description: 'تفاصيل الحدث 2',
        ...eventColors[1],
      },
      {
        id: '3',
        title: 'Event 3',
        date: '2025-11-12',
        description: 'تفاصيل الحدث 3',
        ...eventColors[2],
      },
      {
        id: '4',
        title: 'Conference',
        date: '2025-11-15',
        description: 'تفاصيل الحدث 4',
        ...eventColors[3],
      },
    ],
    [eventColors]
  );

  const handleDateClick = (arg: { dateStr: string }) => {
    // Check if the clicked date has any events
    const dayEvents = events.filter((e) => e.date === arg.dateStr);

    // If no events, make the day non-clickable
    if (dayEvents.length === 0) {
      return;
    }

    // If clicking on the same date that's already open, close it
    if (selectedDate === arg.dateStr) {
      setSelectedDate('');
      setEventsList([]);
      return;
    }

    // Otherwise, show events for the clicked date
    setEventsList(dayEvents);
    setSelectedDate(arg.dateStr);
  };

  // بعد كل اختيار، بنضيف الـ event list تحت الصف يلي فيه اليوم
  useEffect(() => {
    // إزالة أي قائمة سابقة
    const oldContainer = document.getElementById('day-events-container');
    if (oldContainer) oldContainer.remove();

    if (!selectedDate) return;

    // تحديد العنصر الخاص باليوم
    const dayCell = document.querySelector(`[data-date="${selectedDate}"]`);
    if (!dayCell) return;

    // نلاقي الصف (tr) يلي يحتوي على اليوم
    const row = dayCell.closest('tr');
    if (!row) return;

    // إنشاء container جديد تحت الصف
    const container = document.createElement('tr');
    container.id = 'day-events-container';
    container.innerHTML = `
      <td colspan="7" style="padding: 8px;">
        <div id="day-events-wrapper"></div>
      </td>
    `;
    row.insertAdjacentElement('afterend', container);

    // نرندر العناصر جوا الـ container
    const wrapper = document.getElementById('day-events-wrapper');
    if (wrapper && eventsList.length > 0) {
      const content = `
        <div class="p-3 border rounded bg-gray-50">
          <h3 class="font-semibold mb-2">Events for ${selectedDate}:</h3>
          ${eventsList
            .map(
              (e) => `
              <button 
                class="w-full text-left px-3 py-1.5 mb-1 rounded border text-white font-medium hover:opacity-90 transition-opacity" 
                data-id="${e.id}"
                style="background-color: ${
                  e.backgroundColor || '#3b82f6'
                }; border-color: ${e.borderColor || '#2563eb'};"
              >
                ${e.title}
              </button>
            `
            )
            .join('')}
        </div>
      `;
      wrapper.innerHTML = content;

      // نضيف listener لفتح الـ Dialog
      wrapper.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          const event = events.find((ev) => ev.id === btn.dataset.id);
          if (event) {
            setSelectedEvent(event);
          }
        });
      });
    }
  }, [selectedDate, eventsList, events]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderEventContent = (eventInfo: any) => {
    const event = eventInfo.event;
    const bgColor = event.backgroundColor || '#3b82f6';
    const textColor = event.textColor || '#ffffff';
    const eventData: CalendarEvent = {
      id: event.id,
      title: event.title,
      date: event.startStr,
      description: event.extendedProps?.description || '',
      backgroundColor: event.backgroundColor,
      borderColor: event.borderColor,
      textColor: event.textColor,
    };

    return (
      <Tippy content={event.extendedProps?.description || ''} animation="scale">
        <div
          className="text-xs px-1 py-0.5 rounded mb-1 truncate cursor-pointer font-medium"
          style={{
            backgroundColor: bgColor,
            color: textColor,
          }}
          onClick={() => setSelectedEvent(eventData)}
        >
          {event.title}
        </div>
      </Tippy>
    );
  };

  // Get dates that have events
  const datesWithEvents = new Set(events.map((e) => e.date));

  // Function to add CSS class to days without events
  const dayCellClassNames = (arg: { date: Date }) => {
    const dateStr = arg.date.toISOString().split('T')[0];
    if (!dateStr) return '';

    const hasEvents = datesWithEvents.has(dateStr);

    if (!hasEvents) {
      return 'fc-day-no-events';
    }
    return '';
  };

  return (
    <div className="p-4">
      <style>{`
        .fc-day-no-events {
          cursor: default !important;
          opacity: 0.5;
        }
        .fc-day-no-events:hover {
          background-color: transparent !important;
        }
        .fc-day:not(.fc-day-no-events):hover {
          background-color: rgba(0, 0, 0, 0.05) !important;
        }
        .fc-daygrid-day {
          min-height: 180px !important;
        }
        .fc-daygrid-day-frame {
          min-height: 180px !important;
        }
          .fc-col-header-cell{
          background-color: var(--color-neutral-aqua) !important;
        
          }
          .fc-col-header-cell>.fc-scrollgrid-sync-inner{
          color:var(--color-neutral-white) !important;
          display:flex !important;
          justify-content:center !important;
          align-items:center !important;
          min-height:50px !important;
          }
          .fc-header-toolbar{
          margin-bottom:0px !important;
          
          }
          .fc-header-toolbar button{
          background-color: var(--color-brand-blue) !important;
          color:var(--color-neutral-white) !important;
          }
          .fc-header-toolbar button.fc-button-active{
          background-color: var(--color-neutral-aqua) !important;
          color:var(--color-neutral-white) !important;
          }
          .fc-day-other {
          background-color: var(--color-neutral-aqua20) !important;
          }
          .fc-day-other .fc-daygrid-day-frame {
          background-color: var(--color-neutral-aqua20) !important;
          }
          .fc-timeGridWeek-view .fc-timegrid-slots{
          display:none !important;
          }
          .fc-timeGridDay-view .fc-timegrid-body{
          display:none !important;
          }
      `}</style>
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
        }}
        views={{
          dayGridMonth: {
            buttonText: 'Month',
          },
          timeGridWeek: {
            buttonText: 'Week',
          },
          timeGridDay: {
            buttonText: 'Day',
          },
          listWeek: {
            buttonText: 'List',
          },
        }}
        events={events}
        dateClick={handleDateClick}
        eventContent={renderEventContent}
        dayCellClassNames={dayCellClassNames}
        height="auto"
        editable={false}
        selectable={false}
      />

      {/* Modal باستخدام Shadecn */}
      <Dialog
        open={!!selectedEvent}
        onOpenChange={() => setSelectedEvent(null)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedEvent?.title}</DialogTitle>
            <DialogClose />
          </DialogHeader>
          <p className="mt-2">{selectedEvent?.description}</p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
