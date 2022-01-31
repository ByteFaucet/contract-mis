import { ArrowLeftIcon } from '@primer/octicons-react';
import { useNavigate } from 'remix';
import { Link } from './remix';

type AppHeaderProps = {
  title: string;
  showBack?: boolean;
};

export function AppHeader({ title, showBack }: AppHeaderProps) {
  let navigate = useNavigate();
  return (
    <section className='mb-4 font-semibold capitalize tracking-wide border-b border-gray-200 pb-2'>
      {showBack && (
        <Link
          to={'/admin/contracts'}
          onClick={(e) => {
            e.preventDefault();
            navigate(-1);
          }}
          className='flex items-center text-blue-600 mr-2 flex-shrink-0 mb-2'
          preserveParams
        >
          <ArrowLeftIcon />
          <span className='ml-2 text-sm flex-shrink-0'>Go back</span>
        </Link>
      )}
      <h2 className='text-2xl'>{title}</h2>
    </section>
  );
}
