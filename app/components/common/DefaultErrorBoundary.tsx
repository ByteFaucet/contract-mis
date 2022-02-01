import { ErrorBoundaryComponent } from 'remix';

export let DefaultErrorBoundary: ErrorBoundaryComponent = ({ error }) => {
  let stack = error.stack?.replace(/\/home.*\/contract-mis\//g, '<workspace>/');
  return (
    <section className='w-full bg-gray-50 rounded border p-4'>
      <section>
        <h2 className='text-red-900'>{error.message}</h2>
        <pre className='text-red-600'>{stack}</pre>
      </section>
    </section>
  );
};
