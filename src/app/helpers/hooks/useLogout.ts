// remix
import { useSubmit } from 'remix';

export function useLogout() {
  const submit = useSubmit();
  return () => submit(null, { method: 'get', action: '/auth/logout' });
}
