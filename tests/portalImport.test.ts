import { expect, it } from 'vitest';
import { parsePortalCopy } from '../src/domain/portalImport';

const email = 'student@example.edu';
const summary = '0.00%\nClass Attendance\n84.25%\nAssembly Attendance\n0\nNo. of Arrears';
const header = 'DATE\tRECEIPT NO.\tDESCRIPTION\tTOTAL AMOUNT\tCURRENCY\tPRINT';
const row = '2026-03-14T00:00:00\tTEST-1\tSemester payment\t₹  1,234.50\tIndian Rupee';

it('keeps zero values and discards surrounding dashboard text', () => {
  expect(parsePortalCopy(email + '\n' + summary, email)).toEqual({kind:'summary',summary:{classAttendance:0,assemblyAttendance:84.25,arrears:0}});
  expect(() => parsePortalCopy('other@example.edu\n' + summary, email)).toThrow(/different email/);
  expect(() => parsePortalCopy(summary.replace('84.25', '101'), email)).toThrow(/invalid/);
});
it('imports tabular receipts and deduplicates repeat rows', () => {
  expect(parsePortalCopy([header,row,row].join('\n'),email)).toEqual({kind:'receipts',receipts:[
    {date:'2026-03-14',number:'TEST-1',description:'Semester payment',amount:1234.5,currency:'INR'},
  ]});
});
it('rejects an incomplete table without partially importing it', () => {
  for (const invalid of [header,header+'\n'+row+'\n2026-03-15 missing',header+'\n'+row.replace('03-14','02-31')]) {
    expect(() => parsePortalCopy(invalid,email)).toThrow();
  }
});

