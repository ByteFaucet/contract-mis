import NepaliDate from 'nepali-date-converter';

function getCurrentFiscalYear(date = new Date()) {
  let baseNepaliDate = new NepaliDate(date);
  let [thisYear, nextYear] = [
    baseNepaliDate.getYear(),
    baseNepaliDate.getYear() + 1,
  ];

  return {
    start: new NepaliDate(`${thisYear} 04 01`).toJsDate(),
    end: new NepaliDate(`${nextYear} 03 31`).toJsDate(),
    fiscalYear: `${thisYear % 100}/${nextYear % 100}`,
  };
}

export { getCurrentFiscalYear };
