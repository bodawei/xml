/* Copyright ® 2016-2026 by 柏大衛. All rights reserved. */

import { CONFORMANCE_VERSION, ENTITY_ID } from '@tiramisu-xml/basic';
import { STokenSource } from '@tiramisu-xml/basic';
import { gatherStreamResults } from '@tiramisu-xml/basic/test';
import { PTokenStream } from 'node';
import { XMLDECL_PTOKEN, ParseToken } from 'pToken';
import { COMMENT_PTOKEN, ELEMENT_END_PTOKEN, CHARDATA_PTOKEN, ELEMENT_START_PTOKEN } from 'token';

import { CommentExpanderStream } from '../CommentExpanderStream';

describe('CommentExpanderStream (integration)', () => {
   let pTokenStream: PTokenStream;

   function testTransformation(before: string, after: string, done: () => void) {
      const ces = new CommentExpanderStream();
      const sTokenSource = new STokenSource();

      pTokenStream = new PTokenStream(sTokenSource);

      sTokenSource.addText('<?xml encoding="utf-8"?><!--' + before + '-->');
      sTokenSource.endText();
      pTokenStream.pipe(ces);

      gatherStreamResults<ParseToken>(ces, (results) => {
         const result = results.find((r) => r.type === COMMENT_PTOKEN);

         expect(result!.text[0].str).toEqual(after);
         done();
      });
   }

   describe('transformation', () => {
      it('passes through an a comment with no character references', () =>
         new Promise<void>((done) => {
            testTransformation(' this is a test ', ' this is a test ', done);
         }));

      it('passes through a decimal character reference', () =>
         new Promise<void>((done) => {
            testTransformation(' this is &#97; test ', ' this is a test ', done);
         }));

      it('passes through a hex character reference', () =>
         new Promise<void>((done) => {
            testTransformation(' this is &#x61; test ', ' this is a test ', done);
         }));

      it('passes through multiple character references', () =>
         new Promise<void>((done) => {
            testTransformation(' this &#105;s &#x61; test ', ' this is a test ', done);
         }));

      it('handles a character reference at the start', () =>
         new Promise<void>((done) => {
            testTransformation('&#32;this &#105;s &#x61; test ', ' this is a test ', done);
         }));

      it('handles a character reference at the end', () =>
         new Promise<void>((done) => {
            testTransformation('&#32;this &#105;s &#x61; test&#32;', ' this is a test ', done);
         }));
   });

   describe('passthrough', () => {
      it('passes all tokens through', () =>
         new Promise<void>((done) => {
            const sTokenSource = new STokenSource();
            pTokenStream = new PTokenStream(sTokenSource);

            sTokenSource.addText('<?xml encoding="utf-8"?><!--test--><one>foo</one>');
            sTokenSource.endText();

            const cf = new CommentExpanderStream();
            pTokenStream.pipe(cf);

            gatherStreamResults<ParseToken>(cf, (results) => {
               const types = results.map((r) => r.type);

               expect(types).toEqual([
                  CONFORMANCE_VERSION,
                  ENTITY_ID,
                  XMLDECL_PTOKEN,
                  COMMENT_PTOKEN,
                  ELEMENT_START_PTOKEN,
                  CHARDATA_PTOKEN,
                  ELEMENT_END_PTOKEN,
               ]);
               done();
            });
         }));
   });
});
