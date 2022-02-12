import { LoaderFunction } from 'remix';
import {
  workScheduleBankEmailFlow,
  workScheduleContractorEmailFlow,
  generatedHtmlToPdf,
} from '~/services/core';
import { requireUser } from '~/utils/requireUser.server';

export let loader: LoaderFunction = async ({ request }) => {
  return requireUser(request, async ({ user }) => {
    let html = await workScheduleBankEmailFlow(
      {
        contractNo: 'NVO-123',
        projectName: 'Khanepani',
        bankAccountNumber: 'NIBL-123123143285',
        workScheduleBankName: 'Nabil Bank',
      },
      user.office
    );

    let pdf = await generatedHtmlToPdf({ html });

    return new Response(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        //   'Content-Disposition': `attachment; filename="${new Date()}-meh.pdf"`,
      },
    });
  });
};
