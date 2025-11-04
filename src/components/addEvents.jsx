import React, { useState } from 'react';
import { addEvent } from '../config/firebase/firebaseMethod';
import toast from 'react-hot-toast';

function AddEvents({ setShowAddEvent, setEvents }) { 
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");

  const onSubmit = async () => {
    if (!title || !description || !date) {
      toast.error("All fields are required before submitting.");
      return;
    }
    try {
      const newEventId = await addEvent({ title, description, date });
      
      const newEvent = {
        id: newEventId,
        title,
        description,
        date,
        createdAt: new Date(),
      };
      
      setEvents(prevEvents => [...prevEvents, newEvent]);
      
      toast.success("Event added successfully!");
      setTitle("");
      setDescription("");
      setDate("");
      setShowAddEvent(false);
    } catch (error) {
      toast.error(error.message);
    } 
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-8 border border-gray-200">
      <h3 className="text-xl font-bold text-gray-900 mb-4">Create New Event</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Event Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
            placeholder="My awesome event"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
            rows="3"
            placeholder="Add some details about your event..."
          />
        </div>

        <div className="md:col-span-2 flex justify-end space-x-3">
          <button
            onClick={() => setShowAddEvent(false)}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition"
          >
            Create Event
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddEvents