"use client";

import { useEffect, useState } from "react";
import { Calendar as CalendarIcon, Clock, Loader2, AlertCircle } from "lucide-react";

export default function CalendarWidget() {
  const [state, setState] = useState<{ 
    loading: boolean; 
    error?: string; 
    events?: any[];
  }>({ loading: true });

  useEffect(() => {
    async function fetchEvents() {
      setState({ loading: true });
      try {
        const res = await fetch("/api/google/calendar/events");
        const json = await res.json();
        
        if (!res.ok) {
          setState({ 
            loading: false, 
            error: json?.details ?? json?.error ?? "Failed to fetch calendar events",
            events: []
          });
          return;
        }
        
        setState({ 
          loading: false, 
          events: json.events ?? []
        });
      } catch (err: any) {
        setState({ 
          loading: false, 
          error: `Network error: ${String(err)}`,
          events: []
        });
      }
    }
    fetchEvents();
  }, []);

  if (state.loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px] space-y-4">
        <div className="relative">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
        <p className="text-sm text-gray-600 font-medium">Loading calendar events...</p>
      </div>
    );
  }

  if (state.error) {
    const isConfigError = state.error.includes("GOOGLE_SERVICE_ACCOUNT") || 
                          state.error.includes("Missing") ||
                          state.error.includes("config");

    return (
      <div className="flex flex-col items-center justify-center h-[400px] px-4 text-center space-y-4">
        <div className="p-3 bg-red-100 rounded-full">
          <AlertCircle className="h-8 w-8 text-red-600" />
        </div>
        <div>
          <p className="text-sm text-red-600 mb-2 font-semibold">Error: {state.error}</p>
          {isConfigError && (
            <div className="text-xs text-gray-600 max-w-md mt-3 bg-gray-50 rounded-xl p-4 text-left">
              <p className="mb-2 font-semibold">Configuration issue detected.</p>
              <p className="mb-2">
                Please verify the following environment variables are set on the server:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>GOOGLE_SERVICE_ACCOUNT_EMAIL</li>
                <li>GOOGLE_SERVICE_ACCOUNT_KEY</li>
              </ul>
              <p className="mt-3 text-orange-600 font-medium">
                ⚠️ Ensure the service account has been granted access to the Google Calendar.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!state.events || state.events.length === 0) {
    return (
      <div className="h-[400px] flex flex-col items-center justify-center space-y-3">
        <div className="p-4 bg-gray-100 rounded-full">
          <CalendarIcon className="h-10 w-10 text-gray-400" />
        </div>
        <p className="text-sm text-gray-600 font-medium">No upcoming events</p>
        <p className="text-xs text-gray-500">Your calendar is clear for now</p>
      </div>
    );
  }

  return (
    <div className="h-[400px] overflow-y-auto pr-2">
      <div className="space-y-3">
        {state.events.map((ev: any, index: number) => {
          const startDate = ev.start?.dateTime 
            ? new Date(ev.start.dateTime)
            : ev.start?.date 
            ? new Date(ev.start.date)
            : null;
          const endDate = ev.end?.dateTime 
            ? new Date(ev.end.dateTime)
            : ev.end?.date 
            ? new Date(ev.end.date)
            : null;
          
          const formatDate = (date: Date) => {
            return date.toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              hour12: true
            });
          };

          const formatDateOnly = (date: Date) => {
            return date.toLocaleString('en-US', {
              month: 'short',
              day: 'numeric'
            });
          };

          let timeStr = '';
          if (startDate) {
            if (ev.start?.dateTime && endDate) {
              // Has time
              timeStr = `${formatDate(startDate)} → ${formatDate(endDate)}`;
            } else if (ev.start?.date) {
              // All-day event
              timeStr = formatDateOnly(startDate);
            } else {
              timeStr = formatDate(startDate);
            }
          }

          // Google Calendar colors
          const colorMap: Record<string, string> = {
            '1': 'bg-blue-100 border-blue-300 text-blue-700',
            '2': 'bg-green-100 border-green-300 text-green-700',
            '3': 'bg-purple-100 border-purple-300 text-purple-700',
            '4': 'bg-red-100 border-red-300 text-red-700',
            '5': 'bg-yellow-100 border-yellow-300 text-yellow-700',
            '6': 'bg-orange-100 border-orange-300 text-orange-700',
            '7': 'bg-teal-100 border-teal-300 text-teal-700',
            '8': 'bg-gray-100 border-gray-300 text-gray-700',
            '9': 'bg-pink-100 border-pink-300 text-pink-700',
            '10': 'bg-indigo-100 border-indigo-300 text-indigo-700',
            '11': 'bg-cyan-100 border-cyan-300 text-cyan-700',
          };
          
          const eventColor = ev.colorId ? colorMap[ev.colorId] || 'bg-blue-100 border-blue-300 text-blue-700' : 'bg-blue-100 border-blue-300 text-blue-700';

          return (
            <div 
              key={ev.id} 
              className={`group relative p-4 rounded-xl border-2 ${eventColor} hover:shadow-md transition-all duration-200 hover:scale-[1.02]`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-white/60 rounded-lg">
                  <CalendarIcon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 mb-1.5 truncate">{ev.summary ?? "(no title)"}</p>
                  {timeStr && (
                    <div className="flex items-center gap-2 text-xs font-medium opacity-80">
                      <Clock className="h-3 w-3" />
                      <span>{timeStr}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
