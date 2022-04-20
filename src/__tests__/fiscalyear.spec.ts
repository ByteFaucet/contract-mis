import { describe, it, assert } from 'vitest';
import { getCurrentFiscalYear } from '~/shared/utils/date';

describe('Nepali Fiscal Year Testing', () => {
  it('should generate proper fiscal year', () => {
    assert.equal(
      getCurrentFiscalYear(new Date()).fiscalYear,
      '78/79',
      'Fiscal year mismatch'
    );

    assert.equal(
      getCurrentFiscalYear(new Date('2021-04-14')).fiscalYear,
      '77/78',
      'Fiscal year mismatch'
    );

    assert.equal(
      getCurrentFiscalYear(new Date('2022-02-19')).fiscalYear,
      '78/79',
      'Fiscal year mismatch'
    );

    assert.equal(
      getCurrentFiscalYear(new Date('2022-10-14')).fiscalYear,
      '79/80',
      'Fiscal year mismatch'
    );

    assert.equal(
      getCurrentFiscalYear(new Date('2023-04-14')).fiscalYear,
      '79/80',
      'Fiscal year mismatch'
    );

    assert.equal(
      getCurrentFiscalYear(new Date('2024-04-14')).fiscalYear,
      '80/81',
      'Fiscal year mismatch'
    );
  });
});
