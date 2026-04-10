const toDate = (timestamp) => new Date(timestamp);

const isValidDate = (date) => !Number.isNaN(date.getTime());

export const isSameCalendarDay = (leftTimestamp, rightTimestamp) => {
  const leftDate = toDate(leftTimestamp);
  const rightDate = toDate(rightTimestamp);

  if (!isValidDate(leftDate) || !isValidDate(rightDate)) {
    return false;
  }

  return (
    leftDate.getFullYear() === rightDate.getFullYear() &&
    leftDate.getMonth() === rightDate.getMonth() &&
    leftDate.getDate() === rightDate.getDate()
  );
};

export const formatTime = (timestamp) => {
  const date = toDate(timestamp);

  if (!isValidDate(date)) {
    return '';
  }

  const now = new Date();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

export const formatMessageTime = (timestamp) => {
  const date = toDate(timestamp);

  if (!isValidDate(date)) {
    return '';
  }

  return date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit'
  });
};

export const formatDayLabel = (timestamp) => {
  const date = toDate(timestamp);

  if (!isValidDate(date)) {
    return '';
  }

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (isSameCalendarDay(date, today)) {
    return 'Today';
  }

  if (isSameCalendarDay(date, yesterday)) {
    return 'Yesterday';
  }

  return date.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
};

export const formatFullTimestamp = (timestamp) => {
  const date = toDate(timestamp);

  if (!isValidDate(date)) {
    return '';
  }

  return `${formatDayLabel(date)} at ${formatMessageTime(date)}`;
};
