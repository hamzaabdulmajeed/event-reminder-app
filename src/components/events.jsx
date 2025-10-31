import React, { useState, useEffect } from 'react';
import { Calendar, Plus, } from 'lucide-react';
import { getEvent } from '../config/firebase/firebaseMethod';
import AddEvents from './addEvents';
import { useNavigate } from "react-router-dom";
import EventsCards from './eventsCards';
import Navbar from './navbar';

export default function EventCountdownApp() {
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const eventsList = await getEvent();
      setEvents(eventsList);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Your Events</h2>
            <p className="text-gray-600 mt-1">Track all your important dates</p>
          </div>
          <button
            onClick={() => setShowAddEvent(!showAddEvent)}
            className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
          >
            <Plus className="w-5 h-5" />
            <span>Add Event</span>
          </button>
        </div>

        {showAddEvent && (
          <AddEvents setShowAddEvent={setShowAddEvent}
           refreshEvents={fetchEvents}
          />
        )}

        {loading ? (
          <div className="text-center py-16">
            <p className="text-gray-600">Loading events...</p>
          </div>
        ) : (
          <EventsCards events={events} />
        )}
      </div>
    </div>
  );
}