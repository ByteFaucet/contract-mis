import { eachYearOfInterval } from 'date-fns';
import NepaliDate from 'nepali-date-converter';

const BASE_DATE = new NepaliDate('2075 04 01').toJsDate();

function getAllFiscalYears() {
  return Object.fromEntries(
    eachYearOfInterval({
      start: BASE_DATE,
      end: new Date(),
    }).map((date) => {
      let baseNepaliDate = new NepaliDate(date);
      let [thisYear, nextYear] = [
        baseNepaliDate.getYear(),
        baseNepaliDate.getYear() + 1,
      ];
      return [
        `${thisYear % 100}/${nextYear % 100}`,
        [
          new NepaliDate(`${thisYear} 04 01`).toJsDate(),
          new NepaliDate(`${thisYear} 03 31`).toJsDate(),
        ],
      ];
    })
  );
}

export { getAllFiscalYears };
