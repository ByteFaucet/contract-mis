// remix
import { LoaderFunction, Outlet } from 'remix';

export const loader: LoaderFunction = () => {
  // handle some auto routing for login page, if someone accidently goes there
  // for now, this will be empty;
  return {};
};

export default function AdminLayout() {
  return <Outlet />;
}
