// remix
import { useSubmit } from "@remix-run/react";

export function useLogout() {
  const submit = useSubmit();
  return () => submit(null, { method: 'get', action: '/auth/logout' });
}
