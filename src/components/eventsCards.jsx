import React, {useState, useEffect} from 'react'
import { getEvent } from '../config/firebase/firebaseMethod';
import { Calendar, Clock, Edit, Trash2, X, Check } from 'lucide-react';
import { updateEvent, deleteEvent } from "../config/firebase/firebaseMethod"
import SnoozeStatusBadge from '../utils/snoozeStatusBadge';
import toast from 'react-hot-toast';
import { confirmAlert } from 'react-confirm-alert';
import 'react-confirm-alert/src/react-confirm-alert.css';

function EventsCards({events, setEvents, notificationsEnabled}) { 
  const [currentTime, setCurrentTime] = useState(new Date());
  const [editingEvent, setEditingEvent] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    date: ""
  }); 

  const handleEdit = (event) => {
    setEditingEvent(event.id);
    setEditForm({
      title: event.title,
      description: event.description,
      date: event.date
    });
  };

  const handleCancelEdit = () => {
    setEditingEvent(null);
    setEditForm({ title: "", description: "", date: "" });
  };

  const handleSaveEdit = async (eventId) => {
    if (!editForm.title || !editForm.description || !editForm.date) {
      toast.error("All fields are required!");
      return;
    }

    try {
      await updateEvent(eventId, editForm);
      
      setEvents(prevEvents => 
        prevEvents.map(event => 
          event.id === eventId 
            ? { ...event, ...editForm, updatedAt: new Date() }
            : event
        )
      );
      
      toast.success("Event updated successfully!");
      setEditingEvent(null);
    } catch (error) {
      console.error("Update error:", error);
      toast.error("Error updating event: " + error.message);
    }
  };

  const handleDelete = async (eventId, eventTitle) => {
  confirmAlert({
    title: 'Confirm Delete',
    message: `Are you sure you want to delete "${eventTitle}"?`,
    buttons: [
      {
        label: 'Yes, Delete',
        onClick: async () => {
          try {
            await deleteEvent(eventId);
            setEvents(prevEvents => prevEvents.filter(event => event.id !== eventId));
            toast.success("Event deleted successfully!");
          } catch (error) {
            console.error("Delete error:", error);
            toast.error("Error deleting event: " + error.message);
          }
        }
      },
      {
        label: 'Cancel',
        onClick: () => {} // Do nothing
      }
    ]
  });
};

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
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true, isUrgent: false, isSoon: false, progress: 0 };
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / (1000 * 60)) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    const isUrgent = days === 0; 
    const isSoon = days > 0 && days <= 3;

    const totalSeconds = difference / 1000;
    const thirtyDaysInSeconds = 30 * 24 * 60 * 60;
    const progress = Math.max(0, Math.min(100, ((thirtyDaysInSeconds - totalSeconds) / thirtyDaysInSeconds) * 100));

    return { days, hours, minutes, seconds, isPast: false, isUrgent, isSoon, progress };
  };

  const ProgressRing = ({ progress, size = 80, strokeWidth = 8, color }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (progress / 100) * circumference;

    return (
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-gray-200"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-300"
        />
      </svg>
    );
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

      {/* Notification Status Banner */}
      {notificationsEnabled && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-green-500 rounded-full p-2">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-green-900">
                Notifications Active
              </p>
              <p className="text-xs text-green-700">
                You'll be notified 24 hours before your events
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => {
          const timeLeft = calculateTimeLeft(event.date);
          const isEditing = editingEvent === event.id;
          
          const ringColor = timeLeft.isPast 
            ? '#9CA3AF' 
            : timeLeft.isUrgent 
            ? '#EF4444' 
            : timeLeft.isSoon 
            ? '#F59E0B' 
            : '#10B981';

          return (
            <div
              key={event.id}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden border border-gray-200"
            >
              <div className={`h-2 ${
                timeLeft.isPast 
                  ? 'bg-gray-400' 
                  : timeLeft.isUrgent 
                  ? 'bg-red-500' 
                  : timeLeft.isSoon 
                  ? 'bg-yellow-500' 
                  : 'bg-green-500'
              }`}></div>
              <div className="p-6">
                {isEditing ? (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Event Title
                      </label>
                      <input
                        type="text"
                        value={editForm.title}
                        onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                        placeholder="Event Title"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        value={editForm.description}
                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                        rows="2"
                        placeholder="Description"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        value={editForm.date}
                        onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                      />
                    </div>
                    <div className="flex space-x-2 pt-2">
                      <button
                        onClick={() => handleSaveEdit(event.id)}
                        className="flex-1 flex items-center justify-center space-x-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition text-sm"
                      >
                        <Check className="w-4 h-4" />
                        <span>Save</span>
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="flex-1 flex items-center justify-center space-x-1 bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 transition text-sm"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1 pr-2">
                        <h3 className="text-xl font-bold text-gray-900 mb-1">
                          {event.title}
                        </h3>
                        <p className="text-sm text-gray-500">{event.description}</p>
                      </div>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleEdit(event)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Edit Event"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(event.id, event.title)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Delete Event"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Snooze Status Badge */}
                    {notificationsEnabled && <SnoozeStatusBadge eventId={event.id} />}
                    
                    <div className={`bg-gray-50 rounded-lg p-4 mb-4 ${
                      timeLeft.isPast 
                        ? 'border-2 border-gray-300' 
                        : timeLeft.isUrgent 
                        ? 'border-2 border-red-300 bg-red-50' 
                        : timeLeft.isSoon 
                        ? 'border-2 border-yellow-300 bg-yellow-50' 
                        : 'border-2 border-green-300 bg-green-50'
                    }`}>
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
                        <div className="space-y-4">
                          {/* Progress Ring with Days */}
                          <div className="flex justify-center items-center">
                            <div className="relative inline-block">
                              <ProgressRing 
                                progress={100 - timeLeft.progress} 
                                size={120} 
                                strokeWidth={10}
                                color={ringColor}
                              />
                              <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <div className={`text-3xl font-bold ${
                                  timeLeft.isUrgent 
                                    ? 'text-red-600' 
                                    : timeLeft.isSoon 
                                    ? 'text-yellow-600' 
                                    : 'text-green-600'
                                }`}>
                                  {timeLeft.days}
                                </div>
                                <div className="text-xs text-gray-500 uppercase tracking-wide">
                                  Days Left
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Time Details */}
                          <div className="grid grid-cols-3 gap-2">
                            <div className="text-center bg-white rounded-lg p-2 shadow-sm">
                              <div className={`text-xl font-bold ${
                                timeLeft.isUrgent 
                                  ? 'text-red-600' 
                                  : timeLeft.isSoon 
                                  ? 'text-yellow-600' 
                                  : 'text-gray-900'
                              }`}>
                                {String(timeLeft.hours).padStart(2, '0')}
                              </div>
                              <div className="text-xs text-gray-500 uppercase tracking-wide">
                                Hours
                              </div>
                            </div>
                            <div className="text-center bg-white rounded-lg p-2 shadow-sm">
                              <div className={`text-xl font-bold ${
                                timeLeft.isUrgent 
                                  ? 'text-red-600' 
                                  : timeLeft.isSoon 
                                  ? 'text-yellow-600' 
                                  : 'text-gray-900'
                              }`}>
                                {String(timeLeft.minutes).padStart(2, '0')}
                              </div>
                              <div className="text-xs text-gray-500 uppercase tracking-wide">
                                Minutes
                              </div>
                            </div>
                            <div className="text-center bg-white rounded-lg p-2 shadow-sm">
                              <div className={`text-xl font-bold ${
                                timeLeft.isUrgent 
                                  ? 'text-red-600' 
                                  : timeLeft.isSoon 
                                  ? 'text-yellow-600' 
                                  : 'text-gray-900'
                              }`}>
                                {String(timeLeft.seconds).padStart(2, '0')}
                              </div>
                              <div className="text-xs text-gray-500 uppercase tracking-wide">
                                Seconds
                              </div>
                            </div>
                          </div>

                          {/* Status Badges */}
                          {timeLeft.isUrgent && (
                            <div className="text-center">
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 animate-pulse">
                                🔥 Urgent - Less than 24 hours!
                              </span>
                            </div>
                          )}
                          {timeLeft.isSoon && (
                            <div className="text-center">
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                ⚠️ Coming Soon
                              </span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <div className="text-red-500 font-semibold mb-1">Event Passed</div>
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                            ✓ Completed
                          </span>
                        </div>
                      )}
                    </div>
                  </>
                )}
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