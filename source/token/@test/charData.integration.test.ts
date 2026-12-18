/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { ConformanceVersion } from '@tiramisu-xml/basic';
import { STokenSource } from '@tiramisu-xml/basic';
import { makeSTokenMaker } from 'pToken-test';
import { beforeEach, describe, expect, it } from 'vitest';

import { CharDataPToken, parseCharData } from '../charData';
// import * as charData from '../charData';

describe('charData (integration)', () => {
   let confVer: ConformanceVersion;
   let source: STokenSource;

   beforeEach(() => {
      confVer = new ConformanceVersion();
      source = new STokenSource();
   });

   describe('parse()', () => {
      it('parses up to a <', () =>
         new Promise<void>((done) => {
            const expectedSToken = makeSTokenMaker();
            const expected = new CharDataPToken({
               text: expectedSToken('some text'),
            });
            source.addText('some text<foo>');

            parseCharData(source, [], (result) => {
               expect(result).toEqual(expected);
               done();
            });
         }));

      it('parses up to a the specified terminator', () =>
         new Promise<void>((done) => {
            const expectedSToken = makeSTokenMaker();
            const expected = new CharDataPToken({
               text: expectedSToken('some textfoo'),
            });
            source.addText('some textfoo#>');

            parseCharData(source, ['#'], (result) => {
               expect(result).toEqual(expected);
               done();
            });
         }));
   });
});
