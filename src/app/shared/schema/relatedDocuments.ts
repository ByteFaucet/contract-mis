import * as z from 'zod';
import { zfd } from 'zod-form-data';

const newDocumentSchema = zfd.formData({
    // hidden fields
    contractId: z.string().optional(),
    apgId: z.string().optional(),

    // field
    name: z.string(),
    url: z.string(),

    type: z.enum(['PBG_DOC', 'APG_DOC', 'WORK_SCHEDULE_DOC', 'INSURANCE_DOC']),

    _action: z.literal('createDocument'),
});


export type CreateDocumentSchema = z.infer<typeof newDocumentSchema>;

export { newDocumentSchema };
