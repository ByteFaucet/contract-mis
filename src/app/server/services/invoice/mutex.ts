import { Mutex } from 'async-mutex';

let refNoMutex: Mutex;

declare global {
  var __refMutex: Mutex | undefined;
}

if (!global.__refMutex) {
  global.__refMutex = new Mutex();
}

refNoMutex = global.__refMutex;

export { refNoMutex };
