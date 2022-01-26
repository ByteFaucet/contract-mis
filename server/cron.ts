// (todo): Handle everything related to cron
// maybe move to services and just call the cron service
// from there to start

// (design):
// 1. Fetches and creates cron information for all the offices

// 2. the function fetches all the threshold met entries
// 3. Checks if they have been sent a warning yet -> for the bank information and insurance information
// 4. Skip if the warning has been sent
// 5. Send the warning

export const CORN_ID = 'contract-mis-cron';

// function addSchedule(props: AddScheduleProps) {}

// function deleteSchedule(props: { id: string }) {}

// for one office -> 2 jobs always running
// office-about-to-expire-schedule
// office-bank-warning-scheudle

// createPdfFromTemplate({ html, context }): FileBuffer {}
// createSMSTemplate({ template, context }): string {}

// (responsibility):
// 1. Send Email to the contractor (from template)
// 2. Send SMS to the contractor (from template)
// 3. Notify Office Personnel
// aboutToExpireNotify({ office, contract }){}

// aboutToExpireNotifyBank({ office, contract }){}

// notifyOfficePersonnel({office, contract}) {}

// morning 6-10 samma ma sakincha

// templates
