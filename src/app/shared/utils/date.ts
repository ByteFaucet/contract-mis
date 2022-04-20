import NepaliDate from 'nepali-date-converter';

function getFiscalYear(date = new Date()) {
  let baseNepaliDate = new NepaliDate(date);

  // (note): the date for the current nepali year when the fiscal year starts
  const fiscalYearStart = new NepaliDate(
    `${baseNepaliDate.getYear()} 04 01`
  ).toJsDate();

  const hasNewFiscalYearStarted = fiscalYearStart < date;

  let [thisYear, nextYear] = [
    hasNewFiscalYearStarted
      ? baseNepaliDate.getYear()
      : baseNepaliDate.getYear() - 1,
    hasNewFiscalYearStarted
      ? baseNepaliDate.getYear() + 1
      : baseNepaliDate.getYear(),
  ];

  return {
    start: new NepaliDate(`${thisYear} 04 01`).toJsDate(),
    end: new NepaliDate(`${nextYear} 03 31`).toJsDate(),
    fiscalYear: `${thisYear % 100}/${nextYear % 100}`,
  };
}

export { getFiscalYear as getCurrentFiscalYear };
