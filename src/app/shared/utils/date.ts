import NepaliDate from 'nepali-date-converter';

// 79 baishak -> 78/79 ->
// 79 bhadra -> 79/80 -> fiscal

function getFiscalYear(date = new Date()) {
  let baseNepaliDate = new NepaliDate(date);

  // (note): the date for the current nepali year when the fiscal year starts
  const fiscalYearStart = new NepaliDate(
    `${baseNepaliDate.getYear()} 04 01`
  ).toJsDate();

  const hasNewFiscalYearStarted = fiscalYearStart < date;

  if (hasNewFiscalYearStarted) {
    let [thisYear, nextYear] = [
      baseNepaliDate.getYear(),
      baseNepaliDate.getYear() + 1,
    ];

    return {
      start: new NepaliDate(`${thisYear} 04 01`).toJsDate(),
      end: new NepaliDate(`${nextYear} 03 31`).toJsDate(),
      fiscalYear: `${thisYear % 100}/${nextYear % 100}`,
    };
  } else {
    let [thisYear, nextYear] = [
      baseNepaliDate.getYear() - 1,
      baseNepaliDate.getYear(),
    ];

    return {
      start: new NepaliDate(`${thisYear} 04 01`).toJsDate(),
      end: new NepaliDate(`${nextYear} 03 31`).toJsDate(),
      fiscalYear: `${thisYear % 100}/${nextYear % 100}`,
    };
  }
}

export { getFiscalYear as getCurrentFiscalYear };
