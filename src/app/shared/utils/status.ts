import { isPast, sub } from 'date-fns';

function mapDateToStatus(
  date: Date | string | null | undefined,
  threshold: number = 15
) {
  if (!date) return { color: 'gray', label: '-' };

  if (isPast(new Date(date))) return { color: 'red', label: 'expired' };

  if (isPast(sub(new Date(date), { days: threshold + 1 })))
    return { color: 'yellow', label: 'about to expire' };

  return { color: 'green', label: 'on time' };
}

export { mapDateToStatus };
