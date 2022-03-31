import { Mutex } from 'async-mutex';

let createInvoiceMutex: Mutex;

declare global {
  var __createInvoiceMutex: Mutex | undefined;
}

if (!global.__createInvoiceMutex) {
  global.__createInvoiceMutex = new Mutex();
}

createInvoiceMutex = global.__createInvoiceMutex;

export { createInvoiceMutex };
