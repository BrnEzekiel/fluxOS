import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DynamicCalendar } from '@/lib/schemas';

interface CalendarProps {
  calendar: DynamicCalendar;
}

export const Calendar: React.FC<CalendarProps> = ({ calendar }) => {
  return (
    <Card className="w-full col-span-full" aria-label={calendar.ariaLabel}>
      <CardHeader>
        <CardTitle>{calendar.title}</CardTitle>
        {calendar.description && <CardDescription>{calendar.description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {calendar.events && calendar.events.length > 0 ? (
          <div className="space-y-4">
            {calendar.events.map(event => (
              <Card key={event.id} className="bg-secondary/30 p-4">
                <h3 className="text-lg font-semibold">{event.title}</h3>
                <p className="text-sm text-gray-600">{new Date(event.start).toLocaleString()} - {new Date(event.end).toLocaleString()}</p>
                {event.description && <p className="text-sm mt-1">{event.description}</p>}
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-24 bg-gray-100 rounded-md text-gray-500">
            No events scheduled.
          </div>
        )}
      </CardContent>
    </Card>
  );
};