import { useUser } from '~/hooks';

export default function SettingsLayout() {
  const user = useUser();
  return <div>Layout for Settings {JSON.stringify(user, null, 2)}</div>;
}
