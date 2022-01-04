//(note)

import { useUser } from '~/hooks';

export function UserCard() {
  const user = useUser();

  return <span>{user.name}</span>;
}
