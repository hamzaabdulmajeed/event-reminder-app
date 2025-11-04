import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Bell, BellOff } from 'lucide-react';
import { getEvent } from '../config/firebase/firebaseMethod';
import AddEvents from './addEvents';
import EventsCards from './eventsCards';
import Navbar from './navbar';
import NotificationManager from '../utils/notificationmanager';
import toast from 'react-hot-toast';

export default function EventCountdownApp() {
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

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
    checkNotificationPermission();
  }, []);

  const checkNotificationPermission = () => {
    if ('Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted');
    }
  };

  const toggleNotifications = async () => {
    if (notificationsEnabled) {
      setNotificationsEnabled(false);
      toast.success('Notifications disabled.');
    } else {
      if ('Notification' in window) {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          setNotificationsEnabled(true);
          toast.success('Notifications enabled! You will be notified 24 hours before your events.');
        } else {
          toast.error('Notification permission denied. Please enable notifications in your browser settings.');
        }
      } else {
        toast.error('Your browser does not support notifications.');
      }
    }
  };

  useEffect(() => {
    if (!notificationsEnabled || events.length === 0) return;

    NotificationManager.checkEvents(events);

    const interval = setInterval(() => {
      NotificationManager.checkEvents(events);
    }, 60000);

    return () => clearInterval(interval);
  }, [notificationsEnabled, events]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Your Events</h2>
            <p className="text-gray-600 mt-1">Track all your important dates</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={toggleNotifications}
              className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-semibold transition-all ${notificationsEnabled
                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              title={notificationsEnabled ? 'Notifications enabled' : 'Enable notifications'}
            >
              {notificationsEnabled ? (
                <>
                  <Bell className="w-5 h-5" />
                  <span className="hidden sm:inline">Notifications On</span>
                </>
              ) : (
                <>
                  <BellOff className="w-5 h-5" />
                  <span className="hidden sm:inline">Enable Notification</span>
                </>
              )}
            </button>
            <button
              onClick={() => setShowAddEvent(!showAddEvent)}
              className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
            >
              <Plus className="w-5 h-5" />
              <span>Add Event</span>
            </button>
          </div>
        </div>
        {showAddEvent && (
          <AddEvents
            setShowAddEvent={setShowAddEvent}
            setEvents={setEvents}
          />
        )}
        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            <p className="text-gray-600 mt-4">Loading events...</p>
          </div>
        ) : (
          <EventsCards
            events={events}
            setEvents={setEvents}
            notificationsEnabled={notificationsEnabled}
          />
        )}
      </div>
    </div>
  );
}