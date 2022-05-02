import { unstable_createFileUploadHandler, unstable_parseMultipartFormData } from "@remix-run/node";
import path from 'path';
import { generateEtag } from './etag.server';

let uploadHandler = unstable_createFileUploadHandler({
  directory: path.join(process.cwd(), 'uploads'),
  maxFileSize: 5_000_000,
  file: ({ filename }) => {
    let ext = filename.split('.').pop();
    return `${generateEtag(filename)}.${ext}`;
  },
});

async function parseMutlipartFormData(request: Request) {
  return unstable_parseMultipartFormData(request, uploadHandler);
}

export { parseMutlipartFormData };
