import { ArrowLeftIcon } from '@primer/octicons-react';
import { useLocation } from "@remix-run/react";
import { RefreshButton } from './RefershButton';
import { Link } from './remix';

type AppHeaderProps = {
  title: string;
  showBack?: boolean;
  showRefresh?: boolean;
  to?: string;
};

export function AppHeader({
  title,
  showBack,
  to,
  showRefresh = true,
}: AppHeaderProps) {
  let location = useLocation();
  return (
    <>
      <section className='flex justify-between items-baseline border-b border-gray-200 pb-2 mb-4 '>
        <section className='font-semibold capitalize tracking-wide '>
          {showBack && to && (
            <Link
              to={to}
              className='flex items-center text-blue-600 mr-2 flex-shrink-0 mb-2'
              preserveParams
            >
              <ArrowLeftIcon />
              <span className='ml-2 text-sm flex-shrink-0'>Go back</span>
            </Link>
          )}
          <h2 className='text-2xl font-noto'>{title}</h2>
        </section>

        {showRefresh && <RefreshButton refreshPath={location.pathname} />}
      </section>
    </>
  );
}
