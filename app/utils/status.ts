import { isPast, sub } from 'date-fns';

function mapDateToStatus(date: Date | string, threshold: number = 15) {
  if (isPast(new Date(date))) return { color: 'red', label: 'expired' };

  if (isPast(sub(new Date(date), { days: threshold })))
    return { color: 'yellow', label: 'about to expire' };

  return { color: 'green', label: 'on time' };
}

export { mapDateToStatus };
