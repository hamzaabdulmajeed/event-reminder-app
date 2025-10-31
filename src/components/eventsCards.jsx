import React, {useState, useEffect} from 'react'
import { getEvent } from '../config/firebase/firebaseMethod';
import { Calendar, Clock } from 'lucide-react';

function EventsCards({events}) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const calculateTimeLeft = (eventDate) => {
    const eventDateTime = new Date(eventDate + 'T00:00:00');
    const difference = eventDateTime - currentTime;
    
    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / (1000 * 60)) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    return { days, hours, minutes, seconds, isPast: false };
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Total Events</p>
              <p className="text-4xl font-bold mt-2">{events.length}</p>
            </div>
            <Calendar className="w-12 h-12 text-purple-200 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Upcoming</p>
              <p className="text-4xl font-bold mt-2">
                {events.filter(e => new Date(e.date + 'T00:00:00') > currentTime).length}
              </p>
            </div>
            <Clock className="w-12 h-12 text-blue-200 opacity-80" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => {
          const timeLeft = calculateTimeLeft(event.date);
          
          return (
            <div
              key={event.id}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden border border-gray-200"
            >
              <div className={`h-2 ${event.category === 'work' ? 'bg-blue-500' : 'bg-purple-500'}`}></div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                      {event.title}
                    </h3>
                    <p className="text-sm text-gray-500">{event.description}</p>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="flex items-center text-gray-600 text-sm mb-3">
                    <Calendar className="w-4 h-4 mr-2" />
                    {new Date(event.date + 'T00:00:00').toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </div>
                  
                  {!timeLeft.isPast ? (
                    <div className="space-y-2">
                      <div className="text-center pb-2 border-b border-gray-200">
                        <div className="text-4xl font-bold text-gray-900">
                          {timeLeft.days}
                        </div>
                        <div className="text-xs text-gray-500 uppercase tracking-wide">
                          Days
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-2">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-900">
                            {String(timeLeft.hours).padStart(2, '0')}
                          </div>
                          <div className="text-xs text-gray-500 uppercase tracking-wide">
                            Hours
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-900">
                            {String(timeLeft.minutes).padStart(2, '0')}
                          </div>
                          <div className="text-xs text-gray-500 uppercase tracking-wide">
                            Minutes
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-900">
                            {String(timeLeft.seconds).padStart(2, '0')}
                          </div>
                          <div className="text-xs text-gray-500 uppercase tracking-wide">
                            Seconds
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4 text-red-500 font-semibold">
                      Event Passed
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {events.length === 0 && (
        <div className="text-center py-16">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No events yet</h3>
          <p className="text-gray-600">Create your first event to get started!</p>
        </div>
      )}
    </>
  );
}

export default EventsCards
