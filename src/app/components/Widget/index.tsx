import { ActionIcon, Modal } from '@mantine/core';
import { CalendarIcon, PlugIcon } from '@primer/octicons-react';
import { useState } from 'react';

export default function HelperWidget() {
  let [isWidgetModalOpen, setWidgetModalOpen] = useState(false);
  return (
    <>
      <ActionIcon
        className='fixed bottom-0 right-0 mr-12 mb-12 z-[99] min-h-64'
        color='indigo'
        size='xl'
        radius='xl'
        variant='filled'
        p='xl'
        onClick={() => setWidgetModalOpen(true)}
      >
        <CalendarIcon size={24} />
      </ActionIcon>
      <Modal
        title={
          <h1 className='text-xl font-bold'>Contract MIS Helper Utilities</h1>
        }
        opened={isWidgetModalOpen}
        onClose={() => setWidgetModalOpen(false)}
        size='xs'
      >
        <section className='my-2 grid gap-2 -ml-2'>
          <h3 className='text-lg font-bold text-gray-700'>
            Nepali Date Converter
          </h3>
          <iframe
            src='https://www.hamropatro.com/widgets/dateconverter.php'
            frameBorder='0'
            scrolling='no'
            marginWidth={0}
            marginHeight={0}
            style={{
              overflow: 'hidden',
              border: 'none',
              width: '100%',
              height: '150px',
            }}
            allowTransparency
          ></iframe>
          <h3 className='text-lg font-bold text-gray-700'>Nepali Calender</h3>
          <iframe
            src='https://www.hamropatro.com/widgets/calender-medium.php'
            frameBorder='0'
            scrolling='no'
            marginWidth={0}
            marginHeight={0}
            style={{
              overflow: 'hidden',
              border: 'none',
              width: '295px',
              height: '385px',
            }}
            allowTransparency
          ></iframe>
        </section>
      </Modal>
    </>
  );
}
