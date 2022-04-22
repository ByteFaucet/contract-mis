import { eachYearOfInterval } from 'date-fns';
import NepaliDate from 'nepali-date-converter';
import { getCurrentFiscalYear } from './date';

const BASE_DATE = new NepaliDate('2075 04 01').toJsDate();

function getAllFiscalYears() {
  return Object.fromEntries(
    eachYearOfInterval({
      start: BASE_DATE,
      end: new Date(),
    }).map((date) => {
      let { end, start, fiscalYear } = getCurrentFiscalYear(date);
      return [fiscalYear, [start, end]];
    })
  );
}

export { getAllFiscalYears };
