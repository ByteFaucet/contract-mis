import { Modal } from '@mantine/core';
import { MailIcon } from '@primer/octicons-react';
import { useState } from 'react';
import { useLoaderData } from "@remix-run/react";
import { useUser } from '~/client/helpers/hooks';

type MailToProps = {
  email: string;
};

type LoaderData = {
  contract?: TContractDetails;
  templates?: {
    output: 'email';
    flow: 'apg' | 'pbg' | 'eot' | 'insurance' | 'workSchedule';
    to: 'bank' | 'contractor' | 'insurance';
    template: string;
  }[];
};

type CreateMailToLinkProps = {
  to: string;
  cc?: string | null;
  title: string;
};

function createMailToLink(props: CreateMailToLinkProps) {
  return `mailto:${props.to}?${new URLSearchParams({
    subject: props.title,
    ...(props.cc
      ? {
          cc: props.cc.split('\n').join(','),
        }
      : {}),
  })}`;
}

const SUBJECTS_FOR_EMAIL = {
  'contractor-eot': 'Notice for contract expiring soon. IDO Office',
  'contractor-insurance':
    'Notice for contract equipment insurance expiring soon. IDO Office',
  'contractor-apg':
    'Notice for advanced payment guarantee for contract expiring soon. IDO Office',
  'contractor-pbg':
    'Notice for performance bank guarantee for contract expiring soon. IDO Office',
  'contractor-workSchedule':
    'Notice for work schedule for contract expiring soon. IDO Office',
  'bank-workSchedule':
    'Notice for work schedule for contract expiring soon. IDO Office',
  'bank-pbg':
    'Notice for performance bank guarantee for contract expiring soon. IDO Office',
  'bank-apg':
    'Notice for advanced payment guarantee for contract expiring soon. IDO Office',
};

export default function MailTo(props: MailToProps) {
  let [isOpen, setOpen] = useState(false);
  let { contract } = useLoaderData<LoaderData>();
  let user = useUser();

  if (!contract) {
    console.warn(
      `Component MailTo can only be used inside the $id/index route.
       If you are seeing this warning, you are using it outside it.
       And it can malfunction. Please update the code according to use-case,
       and remove the warning to contiune using this component.  
    `
    );
    return <p>{props.email}</p>;
  }

  let validFlows = Object.keys(SUBJECTS_FOR_EMAIL).map((flow) =>
    flow.split('-')
  );

  return (
    <>
      <section>
        <button
          onClick={() => setOpen(true)}
          aria-label='Open Send Email Dialog'
          className='bg-transparent text-blue-600 hover:underline flex gap-2 items-center cursor-pointer underline-offset-4'
        >
          <MailIcon size={18} />
          <p>{props.email}</p>
        </button>
        <p className='text-xs font-bold text-gray-600 mt-1 italic'>
          Open Send Email Dialog
        </p>
      </section>
      <Modal
        size='lg'
        title={
          <p className='text-lg text-gray-800'>Click to open email service</p>
        }
        opened={isOpen}
        onClose={() => setOpen(false)}
      >
        <section className='grid grid-cols-2 gap-4'>
          {validFlows.map(([to, flow]) => {
            return (
              <section key={`${to}/${flow}`}>
                <p className='capitalize text-gray-600 font-semibold'>
                  {to} / {flow}
                </p>
                <a
                  target='_blank'
                  rel='noopener noreferrer'
                  href={createMailToLink({
                    to: props.email,
                    cc: user.office.keyPersonEmails,
                    // @ts-ignore
                    title: SUBJECTS_FOR_EMAIL[`${to}-${flow}`],
                  })}
                  aria-label='Open Send Email Dialog'
                  className='bg-transparent text-blue-600 hover:underline flex gap-2 items-center cursor-pointer underline-offset-4'
                >
                  <MailIcon size={18} />
                  <p>
                    Click to send mail to{' '}
                    <strong className='font-bold italic'>{to}</strong>
                  </p>
                </a>
              </section>
            );
          })}
        </section>
      </Modal>
    </>
  );
}
