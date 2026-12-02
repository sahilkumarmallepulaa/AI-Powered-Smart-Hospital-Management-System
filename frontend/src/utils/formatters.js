const BLOOD_GROUP_LABELS = {
  A_POSITIVE: 'A+',
  A_NEGATIVE: 'A-',
  B_POSITIVE: 'B+',
  B_NEGATIVE: 'B-',
  AB_POSITIVE: 'AB+',
  AB_NEGATIVE: 'AB-',
  O_POSITIVE: 'O+',
  O_NEGATIVE: 'O-',
};

const DURATION_LABELS = {
  LESS_THAN_A_DAY: 'Less than a day',
  ONE_TO_THREE_DAYS: '1 to 3 days',
  FOUR_TO_SEVEN_DAYS: '4 to 7 days',
  ONE_TO_TWO_WEEKS: '1 to 2 weeks',
  MORE_THAN_TWO_WEEKS: 'More than 2 weeks',
};

export function formatDate(dateString) {
  if (!dateString) return '—';
  const parsed = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    const fallback = new Date(dateString);
    return Number.isNaN(fallback.getTime())
      ? dateString
      : fallback.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  return parsed.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatDateTime(dateTimeString) {
  if (!dateTimeString) return '—';
  const parsed = new Date(dateTimeString);
  if (Number.isNaN(parsed.getTime())) return dateTimeString;
  return parsed.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(timeString) {
  if (!timeString) return '—';
  const parts = String(timeString).split(':');
  if (parts.length < 2) return timeString;
  const hour = Number.parseInt(parts[0], 10);
  const minute = parts[1];
  if (Number.isNaN(hour)) return timeString;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minute} ${suffix}`;
}

export function formatBloodGroup(bloodGroup) {
  if (!bloodGroup) return 'Not specified';
  return BLOOD_GROUP_LABELS[bloodGroup] || bloodGroup;
}

export function formatDuration(duration) {
  if (!duration) return '—';
  return DURATION_LABELS[duration] || duration.replace(/_/g, ' ');
}

export function formatCurrency(amount) {
  if (amount === null || amount === undefined || amount === '') return '—';
  const num = Number(amount);
  if (Number.isNaN(num)) return String(amount);
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}
