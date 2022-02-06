// components
import { useUuid } from '@mantine/hooks';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  json,
  LoaderFunction,
  useFetcher,
  useLoaderData,
  useSearchParams,
  useSubmit,
} from 'remix';
import { AppHeader, UnderContruction } from '~/components/common';
import { authenticator } from '~/services/auth/index.server';
import { createPdf } from '~/services/pdf.server';
import { getUser } from '~/services/user/index.server';
import invariant from 'tiny-invariant';
import {
  generateEtag,
  getEmailTemplates,
  notModified,
} from '~/utils/etag.server';
import { Button, Modal, SegmentedControl } from '@mantine/core';
import clsx from 'clsx';
import { EyeIcon } from '@primer/octicons-react';

export let loader: LoaderFunction = async ({ request }) => {
  let url = new URL(request.url);
  let { id } = (await authenticator.isAuthenticated(
    request
  )) as TAuthenticationUser;

  let user = await getUser(id);
  let currentTab = url.searchParams.get('currentTab') ?? 'email';

  invariant(user, 'Must be authenicated user to access this page');

  let etag = generateEtag(`${JSON.stringify(user.office, null, 2)}`);
  let notModifiedResponse = notModified(request, etag);

  if (notModifiedResponse) return notModifiedResponse;

  return json(
    {
      dir: await getEmailTemplates(user.office),
    },
    {
      headers: {
        ETag: etag,
        Vary: 'cookie',
      },
    }
  );
};

function EmailTemplateViewer({
  html,
  core: { output, to, flow },
}: {
  html: string;
  core: {
    output: string;
    to: string;
    flow: string;
  };
}) {
  let iframeRef = useRef<HTMLIFrameElement | null>(null);
  let [isViewerSeen, setViewerSeen] = useState(false);

  let printTemplate = () => {
    if (!iframeRef.current) return;
    iframeRef.current.contentWindow?.print();
  };

  return (
    <>
      <section>
        <section className='flex justify-between items-baseline mr-4'>
          <h1 className='font-bold text-lg text-gray-700'>
            <span className='capitalize'>{output}</span> /{' '}
            <span className='capitalize'>{to}</span> /{' '}
            <span className='capitalize'>{flow}</span>
          </h1>
          <Button className='mb-4' color='indigo' onClick={printTemplate}>
            Print
          </Button>
        </section>

        <section className='relative border rounded p-4 w-full h-64 isolate'>
          <div className='absolute w-full -m-4 h-full bg-gray-50 z-10 opacity-90 grid place-content-center cursor-pointer'></div>
          <div
            className='absolute z-20 -m-4  w-full h-full grid place-content-center cursor-pointer'
            onClick={() => setViewerSeen(true)}
          >
            <div className='text-gray-700 font-bold text-xl flex items-center '>
              <EyeIcon size={18} />
              <span className='ml-2'>Click to view</span>
            </div>
          </div>

          <iframe
            ref={iframeRef}
            srcDoc={html}
            className='w-full h-full'
          ></iframe>
        </section>
      </section>

      <Modal
        size='xl'
        centered={false}
        opened={isViewerSeen}
        className='min-h-screen'
        onClose={() => setViewerSeen(false)}
      >
        <iframe srcDoc={html} className='min-h-screen w-full'></iframe>
      </Modal>
    </>
  );
}
function SMSTemplateViewer({
  sms,
  core: { output, to, flow },
}: {
  sms: string;
  core: {
    output: string;
    to: string;
    flow: string;
  };
}) {
  return (
    <section className='bg-gray-50 p-2 rounded'>
      <h1 className='font-bold text-lg text-gray-600'>
        <span className='capitalize'>{output}</span> /{' '}
        <span className='capitalize'>{to}</span> /{' '}
        <span className='capitalize'>{flow}</span>
      </h1>
      <section className='text-gray-800 font-semibold'>
        {sms.split('\n').map((content, idex) => (
          <p key={`${idex}-#${idex}`}>{content}</p>
        ))}
      </section>
    </section>
  );
}

export default function TemplatesLayout() {
  let { dir } = useLoaderData();

  let [currentTab, setCurrentTab] = useState<'email' | 'sms'>('email');
  let smsTemplates = dir.filter(
    (d: { output: 'sms' | 'email' }) => d.output === 'sms'
  );
  let emailTemplates = dir.filter(
    (d: { output: 'sms' | 'email' }) => d.output === 'email'
  );

  return (
    <>
      <AppHeader title='Templates' showBack={false} showRefresh={true} />

      <section className='grid gap-4'>
        <section>
          <SegmentedControl
            color='indigo'
            onChange={(value: 'email' | 'sms') => {
              setCurrentTab(value);
            }}
            value={currentTab}
            size='lg'
            data={[
              {
                label: 'Email',
                value: 'email',
              },
              { label: 'SMS', value: 'sms' },
            ]}
          />
        </section>
        <section
          className={clsx('grid grid-cols-1 lg:grid-cols-2 gap-4', {
            hidden: currentTab !== 'email',
          })}
        >
          {emailTemplates.map(
            ({
              output,
              to,
              flow,
              template,
            }: {
              output: string;
              to: string;
              flow: string;
              template: string;
            }) => {
              return (
                <section key={`${output}-${to}-${flow}`} className='mt-4'>
                  <EmailTemplateViewer
                    html={template}
                    core={{ output, to, flow }}
                  />
                </section>
              );
            }
          )}
        </section>
        <section
          className={clsx('grid grid-cols-1 md:grid-cols-2 gap-1', {
            hidden: currentTab !== 'sms',
          })}
        >
          {smsTemplates.map(
            ({
              output,
              to,
              flow,
              template,
            }: {
              output: string;
              to: string;
              flow: string;
              template: string;
            }) => {
              return (
                <section key={`${output}-${to}-${flow}`} className='mt-4'>
                  <SMSTemplateViewer
                    sms={template}
                    core={{ output, to, flow }}
                  />
                </section>
              );
            }
          )}
        </section>
      </section>
    </>
  );
}
