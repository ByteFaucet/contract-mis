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
