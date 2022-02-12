import { createHash } from 'crypto';
import fs from 'fs/promises';
import path from 'path';

function generateEtag(tag: string) {
  return createHash('md5').update(tag).digest('hex');
}

function notModified(request: Request, etag: string) {
  let clientEtag = request.headers.get('if-none-match');

  if (clientEtag === etag) {
    return new Response('', {
      status: 304,
      headers: {
        ETag: clientEtag,
      },
    });
  }
}

export { generateEtag, notModified };
