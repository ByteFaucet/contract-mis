// components
import { zodResolver } from '@hookform/resolvers/zod';
import { Badge, Button, Group, Modal } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { PencilIcon } from '@primer/octicons-react';
import { TransportControlType } from '@prisma/client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ActionFunction } from '@remix-run/node';
import { Form, useSubmit, useTransition } from '@remix-run/react';
import { AppHeader } from '~/client/components/common';
import { ImageViewer } from '~/client/components/common/ImageViewer';
import { ContentEditSection } from '~/client/components/pages/contract/sections/ContentEditForm';
import { useUser } from '~/client/helpers/hooks';
import { handleApplicationAction } from '~/server/services/index.server';
import {
  officeUpdateSchema,
  OfficeUpdateSchemaProps,
} from '~/shared/schema/settings';
import { mapErrorToMessage, toFormData } from '~/shared/utils/form';

type SettingContentSectionProps = {
  label: string;
  description: string;
  content: (string | number) | React.ReactNode;
};

type ThresholdItemProps = {
  label: string;
  description: string;
  content: (string | number) | React.ReactNode;
  enabled: boolean;
  transport: TransportControlType[];
  type: 'FINAL' | 'REMINDER';
};

function getActiveTransports(
  type: 'FINAL' | 'REMINDER',
  transport: TransportControlType[]
) {
  let transports = [];

  const finder = (finderEntity: 'EMAIL' | 'SMS') =>
    Boolean(transport.find((value) => value === `${finderEntity}_${type}`));

  if (finder('EMAIL')) transports.push('Email');
  if (finder('SMS')) transports.push('Sms');

  return transports.join('/');
}

function SettingContentSection(props: SettingContentSectionProps) {
  return (
    <section className='w-full p-4 border rounded bg-gray-50'>
      <h1 className='text-lg font-bold text-gray-700'>{props.label}</h1>
      <h4 className='text-sm font-semibold text-gray-400'>
        {props.description}
      </h4>
      <section className='font-semibold text-gray-800 mt-4 font-noto'>
        {props.content}
      </section>
    </section>
  );
}

function ThresholdItem(props: ThresholdItemProps) {
  let activeTransport = getActiveTransports(props.type, props.transport);

  let isEnabled = props.enabled && activeTransport.trim() !== '';

  return (
    <section className='mb-4 flex justify-between items-center'>
      <section>
        <h3 className='text-md font-bold text-gray-700 flex justify-between'>
          <div> {props.label}</div>
        </h3>
        <h4 className='text-sm font-semibold text-gray-400'>
          {props.description}
        </h4>
        <section className='font-semibold text-gray-800 font-noto'>
          {props.content}
        </section>
      </section>
      <section className='flex flex-col gap-2 max-w-xs'>
        <Badge fullWidth variant='filled' color={isEnabled ? 'green' : 'red'}>
          {isEnabled ? 'Enabled' : 'Disabled'}
        </Badge>
        {isEnabled && (
          <Badge fullWidth variant='outline'>
            {getActiveTransports(props.type, props.transport)}
          </Badge>
        )}
      </section>
    </section>
  );
}

export let action: ActionFunction = handleApplicationAction;

export default function SettingsLayout() {
  let office = useUser().office;

  let [isShowOfficeEditModal, setShowOfficeEditModal] = useState(false);

  let {
    name,
    province,
    district,
    ward,
    municipality,
    officePaSha,
    postOfficeHead,
    phoneNumber,
    keyPersonEmails,
    officeHead,
    bankAccountNumber,
    keyPersonPhoneNumbers,
    officeEmail,
    letterHeadSubtitle,
    letterHeadTitle,
  } = office;
  let submit = useSubmit();

  let {
    control,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<OfficeUpdateSchemaProps>({
    defaultValues: {
      name,
      province: province ?? '',
      district,
      ward,
      municipality,
      officePaSha,
      postOfficeHead,
      phoneNumber,
      keyPersonEmails,
      officeHead,
      id: office.id,
      bankAccountNumber,
      keyPersonPhoneNumbers,
      officeEmail: officeEmail ?? undefined,
      letterHeadSubtitle,
      letterHeadTitle,
      _action: 'updateOfficeInformation',
    },
    resolver: zodResolver(officeUpdateSchema),
  });
  let transition = useTransition();

  let isUpdating =
    (transition.state === 'submitting' || transition.state === 'loading') &&
    transition.submission?.formData.get('_action') ===
      'updateOfficeInformation';

  useDidUpdate(() => {
    if (!isUpdating) setShowOfficeEditModal(false);
  }, [isUpdating]);

  let errors = mapErrorToMessage(formErrors);

  return (
    <>
      <section className='mr-4 '>
        <AppHeader title='Application Settings' />
        <section className='mt-4 border-b border-gray-300 pb-4'>
          <Group position='right'>
            <Button
              color='indigo'
              onClick={() => setShowOfficeEditModal(true)}
              leftIcon={<PencilIcon size={12} />}
            >
              Edit Office Information{' '}
            </Button>
          </Group>
          <section className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mt-2 gap-4'>
            <SettingContentSection
              label='Office Name'
              description='Public Office Name'
              content={`${office.name}`}
            />
            <SettingContentSection
              label='Office Location'
              description='Public Office Location'
              content={`${office.ward}-${office.municipality},${
                office.district
              },${office.province ?? ''}`}
            />

            <SettingContentSection
              label='Office Phone Number'
              description='Office Phone Number'
              content={office.phoneNumber}
            />
            <SettingContentSection
              label='Office Email Address'
              description='Office Email Address'
              content={office.officeEmail}
            />
            <SettingContentSection
              label='Office Head'
              description='Name of office head'
              content={office.officeHead}
            />
            <SettingContentSection
              label='Office Head Public Post'
              description='Post of office head'
              content={
                <section>
                  {office.postOfficeHead.split('\n').map((post, idx) => (
                    <p key={`${post}-${idx}`}>{post}</p>
                  ))}
                </section>
              }
            />
            <SettingContentSection
              label='Office Letter Head'
              description='Configuration related to office letter head for templates'
              content={
                <section className='grid gap-4'>
                  <SettingContentSection
                    label='Title'
                    description='Office Letter Head Title'
                    content={office.letterHeadTitle.split('\n').map((para) => (
                      <p key={para}>{para}</p>
                    ))}
                  />
                  <SettingContentSection
                    label='SubTitle'
                    description='Office Letter Head Subtitle'
                    content={office.letterHeadSubtitle
                      .split('\n')
                      .map((para) => (
                        <p key={para}>{para}</p>
                      ))}
                  />
                </section>
              }
            />

            <SettingContentSection
              label='Pa. Sha '
              description='Pa. Sha'
              content={office.officePaSha}
            />
            <SettingContentSection
              label='Office Key Person Emails'
              description='Emails Alerts for verification are sent to these email'
              content={
                <ol>
                  {office.keyPersonEmails
                    ?.split('\n')
                    .filter((email) => email.length !== 0)
                    .map((email, index) => (
                      <li key={email}>
                        {index + 1}. {email}
                      </li>
                    ))}
                </ol>
              }
            />
            <SettingContentSection
              label='Office Key Person Phone numbers'
              description='SMS Alerts for verification are sent to these number'
              content={
                <ol>
                  {office.keyPersonPhoneNumbers
                    ?.split('\n')
                    .filter((phone) => phone.length !== 0)
                    .map((phone, index) => (
                      <li key={phone}>
                        {index + 1}. {phone}
                      </li>
                    ))}
                </ol>
              }
            />
            <SettingContentSection
              label='Bank Account Number'
              description='Bank Account Number'
              content={office.bankAccountNumber}
            />
          </section>
        </section>

        <section className='border-b border-gray-300 pb-4'>
          <h2 className='text-center  text-indigo-600 bg-gray-50 mb-4 p-2 rounded font-semibold text-sm'>
            Please contact the maintenance team to update threshold
          </h2>
          <section className='grid grid-cols-1 md:grid-cols-2  gap-4'>
            <section className='w-full p-4 border rounded bg-gray-50'>
              <h2 className='text-lg text-center font-bold text-gray-700 border-b border-gray-600'>
                Reminder Thresholds
              </h2>
              <p className='text-sm font-bold text-gray-700 mb-4'>
                Following thresholds are used to remind the contractor about
                thier contract expiring soon.
              </p>
              <ThresholdItem
                type='REMINDER'
                transport={office.settings.transportEot}
                enabled={
                  office.settings.sendEot === 'ALL' ||
                  office.settings.sendEot === 'REMINDER'
                }
                label='End of Time Threshold'
                description='No. of days before expiration to remind the contractor by Email/SMS'
                content={`${office.settings.reminderEotThreshold} days`}
              />
              <ThresholdItem
                type='REMINDER'
                transport={office.settings.transportPbg}
                enabled={
                  office.settings.sendPbg === 'ALL' ||
                  office.settings.sendPbg === 'REMINDER'
                }
                label='PBG Threshold'
                description='No. of days before expiration to remind the contractor by Email/SMS'
                content={`${office.settings.reminderPbgThreshold} days`}
              />
              <ThresholdItem
                type='REMINDER'
                transport={office.settings.transportApg}
                enabled={
                  office.settings.sendApg === 'ALL' ||
                  office.settings.sendApg === 'REMINDER'
                }
                label='APG Threshold'
                description='No. of days before expiration to remind the contractor by Email/SMS'
                content={`${office.settings.reminderApgThreshold} days`}
              />
              <ThresholdItem
                type='REMINDER'
                transport={office.settings.transportWorkSchedule}
                enabled={
                  office.settings.sendWorkSchedule === 'ALL' ||
                  office.settings.sendWorkSchedule === 'REMINDER'
                }
                label='WorkSchedule Threshold'
                description='No. of days before expiration to remind the contractor by Email/SMS'
                content={`${office.settings.reminderWorkScheduleThreshold} days`}
              />
              <ThresholdItem
                type='REMINDER'
                transport={office.settings.transportInsurance}
                enabled={
                  office.settings.sendInsurance === 'ALL' ||
                  office.settings.sendInsurance === 'REMINDER'
                }
                label='Insurance Email/SMS Threshold'
                description='No. of days before expiration to remind the contractor by Email/SMS'
                content={`${office.settings.reminderInsuraceThreshold} days`}
              />
            </section>
            <section className='w-full p-4 border rounded bg-gray-50'>
              <h2 className='text-lg text-center font-bold text-gray-700 border-b border-gray-600'>
                Final Delivery Thresholds
              </h2>
              <p className='text-sm font-bold text-gray-700 mb-4'>
                Following thresholds are used to send the email to bank,
                insurace or the contract because contractors failed to submit
                their new information
              </p>
              <ThresholdItem
                type='FINAL'
                transport={office.settings.transportEot}
                enabled={
                  office.settings.sendEot === 'ALL' ||
                  office.settings.sendEot === 'FINAL'
                }
                label='End of Time Threshold'
                description='No. of days before expiration to send the email/sms to contractor'
                content={`${office.settings.finalDeliveryEotThreshold} days`}
              />
              <ThresholdItem
                type='FINAL'
                transport={office.settings.transportPbg}
                enabled={
                  office.settings.sendPbg === 'ALL' ||
                  office.settings.sendPbg === 'FINAL'
                }
                label='PBG Threshold'
                description='No. of days before expiration to send the email/sms to bank'
                content={`${office.settings.finalDeliveryPbgThreshold} days`}
              />
              <ThresholdItem
                type='FINAL'
                transport={office.settings.transportApg}
                enabled={
                  office.settings.sendApg === 'ALL' ||
                  office.settings.sendApg === 'FINAL'
                }
                label='APG Threshold'
                description='No. of days before expiration to send the email/sms to bank'
                content={`${office.settings.finalDeliveryApgThreshold} days`}
              />
              <ThresholdItem
                type='FINAL'
                transport={office.settings.transportWorkSchedule}
                enabled={
                  office.settings.sendWorkSchedule === 'ALL' ||
                  office.settings.sendWorkSchedule === 'FINAL'
                }
                label='WorkSchedule Threshold'
                description='No. of days before expiration to send the email/sms to bank'
                content={`${office.settings.finalDeliveryWorkScheduleThreshold} days`}
              />
              <ThresholdItem
                type='FINAL'
                transport={office.settings.transportInsurance}
                enabled={
                  office.settings.sendInsurance === 'ALL' ||
                  office.settings.sendInsurance === 'FINAL'
                }
                label='Insurance Threshold'
                description='No. of days before expiration to send the email/sms to insurance'
                content={`${office.settings.finalDeliveryInsuranceThreshold} days`}
              />
            </section>
          </section>
        </section>

        <section className='mt-4 border-b border-gray-300 pb-4 '>
          <h2 className='text-center text-indigo-600 bg-gray-50 mb-4 p-2 rounded font-semibold text-sm'>
            Please contact the maintenance team to update Sign of Office Head
            and Stamp of Office
          </h2>
          <section className='grid grid-cols-3 gap-2'>
            <section>
              <h1 className='text-lg font-bold text-gray-700'>
                Signature of Office Head
              </h1>
              <h4 className='text-sm font-semibold text-gray-400'>
                Signature of current head officer of public office
              </h4>
              {office.officeHeadSign ? (
                <ImageViewer
                  width={64}
                  alt='Signature of Office Head'
                  className='object-scale-down h-64 w-64'
                  height={64}
                  src={office.officeHeadSign}
                />
              ) : (
                <p>No Office Head Sign Found</p>
              )}
            </section>
            <section>
              <h1 className='text-lg font-bold text-gray-700'>
                Stamp of Office
              </h1>
              <h4 className='text-sm font-semibold text-gray-400'>
                Stamp of current public office
              </h4>
              {office.officeStamp ? (
                <ImageViewer
                  width={64}
                  alt='Stamp of Office'
                  className='object-scale-down h-64 w-64'
                  height={64}
                  src={office.officeStamp}
                />
              ) : (
                <p>No Office Head Stamp Found</p>
              )}
            </section>
          </section>
        </section>
      </section>

      <Modal
        title='Edit Office Information'
        opened={isShowOfficeEditModal}
        closeOnClickOutside={false}
        size='lg'
        onClose={() => setShowOfficeEditModal(false)}
      >
        <h2 className='text-indigo-600 bg-gray-50 mb-4 p-2 rounded font-semibold text-sm'>
          Please contact the maintenance team to update Sign of Office Head and
          Stamp of Office
        </h2>
        <Form
          method='post'
          onSubmit={handleSubmit((values) => {
            submit(toFormData(values), { method: 'post' });
          })}
        >
          <section className='grid grid-cols-2 gap-4'>
            <ContentEditSection
              control={control}
              errorMessage={errors?.name}
              label='Office Name'
              description='Public Office Name'
              name='name'
              type='text'
              required
            />

            <ContentEditSection
              control={control}
              errorMessage={errors?.phoneNumber}
              label='Office Phone Number'
              description='Office Phone Number'
              name='phoneNumber'
              type='text'
              required
            />
            <ContentEditSection
              control={control}
              errorMessage={errors?.officeEmail}
              label='Office Email Address'
              description='Office Email Address'
              name='officeEmail'
              type='text'
              required
            />

            <ContentEditSection
              control={control}
              errorMessage={errors?.province}
              label='Province'
              description='Office Province'
              name='province'
              type='text'
              required
            />
            <ContentEditSection
              control={control}
              errorMessage={errors?.district}
              label='District'
              description='Office District'
              name='district'
              type='text'
              required
            />
            <ContentEditSection
              control={control}
              errorMessage={errors?.municipality}
              label='Municipality'
              description='Office Municipality'
              name='municipality'
              type='text'
              required
            />
            <ContentEditSection
              control={control}
              errorMessage={errors?.ward}
              label='Ward'
              description='Office Ward'
              name='ward'
              type='text'
              required
            />
            <ContentEditSection
              control={control}
              errorMessage={errors?.officePaSha}
              label='Pa Sha.'
              description='Pa Sha. Number'
              name='officePaSha'
              type='text'
              required
            />
            <ContentEditSection
              control={control}
              errorMessage={errors?.bankAccountNumber}
              label='Offical Bank Account Number'
              description='Please add office bank account number'
              name='bankAccountNumber'
              type='text'
              required
            />

            <section className='col-span-2'>
              <ContentEditSection
                control={control}
                errorMessage={errors?.keyPersonEmails}
                label='Office Key Person Emails'
                description='Emails Alerts for verification are sent to these email'
                name='keyPersonEmails'
                type='description'
                required
              />
              <ContentEditSection
                control={control}
                errorMessage={errors?.keyPersonPhoneNumbers}
                label='Office Key Person Phone Numbers'
                description='Phone Alerts for verification are sent to these number'
                name='keyPersonPhoneNumbers'
                type='description'
                required
              />
              <ContentEditSection
                control={control}
                errorMessage={errors?.officeHead}
                label='Name of Office head'
                description='Current residing head public officer name'
                name='officeHead'
                type='text'
                required
              />
              <ContentEditSection
                control={control}
                errorMessage={errors?.postOfficeHead}
                label='Post of Office Head'
                description='Post of current office head'
                name='postOfficeHead'
                type='description'
                required
              />
            </section>
          </section>

          <section className='col-span-2'>
            <ContentEditSection
              control={control}
              errorMessage={errors?.officeHead}
              label='Office Letter Head Title'
              description='Office Letter Head Title'
              name='letterHeadTitle'
              type='description'
              required
            />
            <ContentEditSection
              control={control}
              errorMessage={errors?.postOfficeHead}
              label='Office Letter Head SubTitle'
              description='Office Letter Head SubTitle'
              name='letterHeadSubtitle'
              type='description'
              required
            />
          </section>

          <div className='py-3 sm:flex sm:flex-row-reverse mt-4'>
            <Button
              variant='filled'
              color='indigo'
              fullWidth
              loading={isUpdating}
              leftIcon={<PencilIcon size={12} />}
              type='submit'
              name='_action'
              value='updateOfficeInformation'
            >
              Update Information
            </Button>
            <Button
              variant='outline'
              fullWidth
              className='mr-2'
              onClick={() => setShowOfficeEditModal(false)}
            >
              Cancel
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
}
