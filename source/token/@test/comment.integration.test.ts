/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { ConformanceVersion } from '@tiramisu-xml/basic';
import { toSToken, STokenSource } from '@tiramisu-xml/basic';
import { makeSTokenMaker } from 'pToken-test';
import { beforeEach, describe, expect, it } from 'vitest';

import { CommentPToken, parseComment } from '../comment';

describe('comment (integration)', () => {
   let commentPToken: CommentPToken;
   let confVer: ConformanceVersion;

   beforeEach(() => {
      confVer = new ConformanceVersion();
      const expectedSToken = makeSTokenMaker();
      commentPToken = new CommentPToken({
         open: toSToken(''),
         text: [expectedSToken('my comment')],
         close: expectedSToken('-->'),
      });
      (commentPToken as any).open = expectedSToken('<!--');
   });

   describe('parse()', () => {
      it('produces a full PToken result', () =>
         new Promise<void>((done) => {
            const source = new STokenSource();
            source.addText('my comment-->');
            source.endText();

            parseComment(source, commentPToken.open, (parsing) => {
               expect(parsing).toEqual(commentPToken);
               done();
            });
         }));

      it('parses a comment with double hyphens in it that ends early', () =>
         new Promise<void>((done) => {
            const source = new STokenSource();
            const expectedSToken = makeSTokenMaker();
            const pToken = new CommentPToken({
               open: commentPToken.open,
               text: [
                  expectedSToken('my '),
                  expectedSToken('--'),
                  expectedSToken('comment'),
                  expectedSToken('--'),
               ],
               close: undefined,
            });
            source.addText('my --comment--');
            source.endText();

            parseComment(source, pToken.open, (parsing) => {
               expect(parsing).toEqual(pToken);
               done();
            });
         }));
   });
});
