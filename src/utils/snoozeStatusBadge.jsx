import React, { useState, useEffect } from 'react';
import { Clock, X } from 'lucide-react';
import NotificationManager from './notificationmanager';

function SnoozeStatusBadge({ eventId }) {
  const [snoozeStatus, setSnoozeStatus] = useState({ snoozed: false });

  useEffect(() => {
    const updateStatus = () => {
      const status = NotificationManager.getSnoozeStatus(eventId);
      setSnoozeStatus(status);
    };

    updateStatus();
    const interval = setInterval(updateStatus, 60000);

    return () => clearInterval(interval);
  }, [eventId]);

  const handleUnsnooze = () => {
    NotificationManager.clearNotificationStatus(eventId);
    setSnoozeStatus({ snoozed: false });
  };

  if (!snoozeStatus.snoozed) {
    return null;
  }

  return (
    <div className="mt-2 flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg p-2">
      <div className="flex items-center space-x-2">
        <Clock className="w-4 h-4 text-blue-600" />
        <div>
          <p className="text-xs font-semibold text-blue-900">
            Snoozed for {snoozeStatus.minutesRemaining} min
          </p>
          <p className="text-xs text-blue-600">
            Until {snoozeStatus.until.toLocaleTimeString()}
          </p>
        </div>
      </div>
      <button
        onClick={handleUnsnooze}
        className="p-1 hover:bg-blue-100 rounded transition"
        title="Cancel snooze"
      >
        <X className="w-4 h-4 text-blue-600" />
      </button>
    </div>
  );
}

export default SnoozeStatusBadge;