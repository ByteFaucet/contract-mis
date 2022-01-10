import { createHash } from 'crypto';

function generateEtag(tag: string) {
  return createHash('md5').update(tag).digest('hex');
}

export { generateEtag };
