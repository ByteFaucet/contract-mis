import { Button } from '@mantine/core';
import { HistoryIcon } from '@primer/octicons-react';
import { ErrorBoundaryComponent, Form } from 'remix';

export let DefaultErrorBoundary: ErrorBoundaryComponent = ({ error }) => {
  let stack = error.stack?.replace(/\/home.*\/contract-mis\//g, '<workspace>/');

  // (todo): add sentry error tracking
  if (process.env.NODE_ENV !== 'development')
    return (
      <section className='min-w-screen min-h-screen grid place-content-center bg-gray-50 rounded border p-4'>
        <section className='max-w-lg text-center grid gap-2'>
          <h2 className='font-bold text-red-600 text-xl'>
            There is issue with your connection or a server error has occurred
          </h2>
          <h2 className='font-semibold text-lg text-gray-500'>
            Please reload to retry connection
          </h2>
          <p className='text-gray-500 text-sm font-semibold'>
            If this error presists please contact maintainece team
          </p>

          <Form reloadDocument>
            {/* (todo): catch error and pass it to some provider */}
            <Button leftIcon={<HistoryIcon />} type='submit'>
              Reload Server Connection
            </Button>
          </Form>
        </section>
      </section>
    );

  return (
    <section className='w-full bg-gray-50 rounded border p-4'>
      <section>
        <h2 className='text-red-900'>{error.message}</h2>
        <pre className='text-red-600'>{stack}</pre>
      </section>
    </section>
  );
};
