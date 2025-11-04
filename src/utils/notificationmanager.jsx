import toast from 'react-hot-toast';

class NotificationManager {
  constructor() {
    this.notifiedEvents = new Set();
    this.snoozedEvents = new Map();
    this.loadPersistedData();
  }
  loadPersistedData() {
    try {
      const snoozedData = localStorage.getItem('snoozedEvents');
      if (snoozedData) {
        const parsed = JSON.parse(snoozedData);
        Object.entries(parsed).forEach(([eventId, snoozeTime]) => {
          if (snoozeTime > Date.now()) {
            this.snoozedEvents.set(eventId, snoozeTime);
          }
        });
      }
    } catch (error) {
      console.error('Error loading snoozed events:', error);
    }
  }
  persistSnoozeData() {
    try {
      const snoozedData = {};
      this.snoozedEvents.forEach((snoozeTime, eventId) => {
        if (snoozeTime > Date.now()) {
          snoozedData[eventId] = snoozeTime;
        }
      });
      localStorage.setItem('snoozedEvents', JSON.stringify(snoozedData));
    } catch (error) {
      console.error('Error persisting snoozed events:', error);
    }
  }

  async requestPermission() {
    if (!('Notification' in window)) {
      toast.error('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  shouldNotify(eventId, eventDate) {
    if (this.notifiedEvents.has(eventId)) {
      return false;
    }
    const snoozeTime = this.snoozedEvents.get(eventId);
    if (snoozeTime && Date.now() < snoozeTime) {
      return false;
    } else if (snoozeTime && Date.now() >= snoozeTime) {
      this.snoozedEvents.delete(eventId);
      this.persistSnoozeData();
    }
    const eventDateTime = new Date(eventDate + 'T00:00:00');
    const now = new Date();
    const hoursUntil = (eventDateTime - now) / (1000 * 60 * 60);
    return hoursUntil > 0 && hoursUntil <= 24;
  }

  showNotification(event) {
    if (Notification.permission !== 'granted') {
      return null;
    }

    const eventDateTime = new Date(event.date + 'T00:00:00');
    const now = new Date();
    const hoursUntil = Math.floor((eventDateTime - now) / (1000 * 60 * 60));
    const minutesUntil = Math.floor((eventDateTime - now) / (1000 * 60));

    let body = '';
    let urgency = 'normal';
    
    if (hoursUntil < 1) {
      body = `⚡ Starting in ${minutesUntil} minutes!\n${event.description}`;
      urgency = 'urgent';
    } else if (hoursUntil < 6) {
      body = `🔥 Starting in ${hoursUntil} hours!\n${event.description}`;
      urgency = 'urgent';
    } else if (hoursUntil < 24) {
      body = `📅 Starting in ${hoursUntil} hours\n${event.description}`;
      urgency = 'normal';
    }

    try {
      const notification = new Notification(`${urgency === 'urgent' ? '🔔' : '📌'} ${event.title}`, {
        body: body,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: event.id,
        requireInteraction: true,
        silent: false,
        data: { 
          eventId: event.id,
          eventTitle: event.title,
          eventDate: event.date
        }
      });

      this.notifiedEvents.add(event.id);
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
      notification.onclose = () => {
        console.log(`Notification closed for ${event.title}`);
      };
      notification.onerror = (error) => {
        console.error('Notification error:', error);
      };
      this.showActionPrompt(event);

      return notification;
    } catch (error) {
      console.error('Error showing notification:', error);
      return null;
    }
  }

  showActionPrompt(event) {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      animation: fadeIn 0.3s ease-in;
    `;

    const dialog = document.createElement('div');
    dialog.style.cssText = `
      background: white;
      border-radius: 16px;
      padding: 24px;
      max-width: 400px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      animation: slideUp 0.3s ease-out;
    `;

    dialog.innerHTML = `
      <style>
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .action-btn {
          width: 100%;
          padding: 12px;
          margin: 6px 0;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .action-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        .action-btn.primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
        .action-btn.secondary {
          background: #f3f4f6;
          color: #374151;
        }
        .action-btn.dismiss {
          background: #fee2e2;
          color: #dc2626;
        }
      </style>
      <div>
        <h3 style="margin: 0 0 8px 0; font-size: 20px; color: #111827; font-weight: 700;">
          🔔 ${event.title}
        </h3>
        <p style="margin: 0 0 20px 0; color: #6b7280; font-size: 14px;">
          ${event.description}
        </p>
        <div>
          <button class="action-btn primary" data-action="view">
            👀 View Event Details
          </button>
          <button class="action-btn secondary" data-action="snooze-15">
            ⏰ Snooze 15 minutes
          </button>
          <button class="action-btn secondary" data-action="snooze-30">
            ⏰ Snooze 30 minutes
          </button>
          <button class="action-btn secondary" data-action="snooze-60">
            ⏰ Snooze 1 hour
          </button>
          <button class="action-btn secondary" data-action="remind-later">
            📌 Remind me later (2 hours)
          </button>
          <button class="action-btn dismiss" data-action="dismiss">
            ❌ Dismiss
          </button>
        </div>
      </div>
    `;

    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    dialog.addEventListener('click', (e) => {
      const action = e.target.dataset.action;
      if (!action) return;

      switch (action) {
        case 'view':
          window.focus();
          break;
        case 'snooze-15':
          this.snoozeNotification(event.id, 15);
          this.showToast('Snoozed for 15 minutes');
          break;
        case 'snooze-30':
          this.snoozeNotification(event.id, 30);
          this.showToast('Snoozed for 30 minutes');
          break;
        case 'snooze-60':
          this.snoozeNotification(event.id, 60);
          this.showToast('Snoozed for 1 hour');
          break;
        case 'remind-later':
          this.snoozeNotification(event.id, 120);
          this.showToast('Will remind you in 2 hours');
          break;
        case 'dismiss':
          this.dismissNotification(event.id);
          this.showToast('Notification dismissed');
          break;
      }

      document.body.removeChild(overlay);
    });
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        document.body.removeChild(overlay);
      }
    });
  }
  showToast(message) {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #111827;
      color: white;
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 14px;
      z-index: 10000;
      animation: slideIn 0.3s ease-out;
    `;
    toast.innerHTML = `
      <style>
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      </style>
      ${message}
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'slideIn 0.3s ease-out reverse';
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, 3000);
  }

  snoozeNotification(eventId, minutes = 30) {
    const snoozeUntil = Date.now() + (minutes * 60 * 1000);
    this.snoozedEvents.set(eventId, snoozeUntil);
    this.notifiedEvents.delete(eventId);
    this.persistSnoozeData();
    console.log(`Event ${eventId} snoozed for ${minutes} minutes`);
  }

  dismissNotification(eventId) {
    this.notifiedEvents.add(eventId);
    this.snoozedEvents.delete(eventId);
    this.persistSnoozeData();
    console.log(`Event ${eventId} dismissed`);
  }

  clearNotificationStatus(eventId) {
    this.notifiedEvents.delete(eventId);
    this.snoozedEvents.delete(eventId);
    this.persistSnoozeData();
  }
  getSnoozeStatus(eventId) {
    const snoozeTime = this.snoozedEvents.get(eventId);
    if (snoozeTime && snoozeTime > Date.now()) {
      const minutesRemaining = Math.ceil((snoozeTime - Date.now()) / (1000 * 60));
      return {
        snoozed: true,
        until: new Date(snoozeTime),
        minutesRemaining
      };
    }
    return { snoozed: false };
  }

  checkEvents(events) {
    events.forEach(event => {
      if (this.shouldNotify(event.id, event.date)) {
        this.showNotification(event);
      }
    });
    this.snoozedEvents.forEach((snoozeTime, eventId) => {
      if (snoozeTime < Date.now()) {
        this.snoozedEvents.delete(eventId);
      }
    });
    this.persistSnoozeData();
  }
}

export default new NotificationManager();