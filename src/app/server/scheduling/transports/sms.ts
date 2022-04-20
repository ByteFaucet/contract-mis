import { CONFIG } from '~/shared/config';

type SMSProps = {
  to: string;
  text: string;
};

type SparrowSMS = {
  response_code: number;
  response: string;
  count: number;
};

export async function sendSMS(props: SMSProps) {
  const { to, text } = props;

  if (process.env.MOCK === 'enabled') {
    console.log({
      type: 'SMS',
      ...props,
    });
    return;
  }

  const { BASE_URL, SPARROW_TOKEN } = CONFIG.SMS;
  const smsBaseUrl = `${BASE_URL}/sms`;

  const params = new URLSearchParams({
    // (todo): Must be able to change this according the office name later on.
    // make sure you create an account in SparrowSMS first.
    from: 'IdoAlert',
    to,
    text,
    token: SPARROW_TOKEN,
  });

  try {
    const response = await fetch(`${smsBaseUrl}?${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    const json = await response.json();

    const {
      response_code,
      response: message,
      count,
    } = json as { response_code: number; response: string; count: number };

    if (response_code !== 200) throw new Error(JSON.stringify(json));

    return json;
  } catch (error) {
    console.log('[Error Sending SMS]: ', error);
    throw error;
  }
}
