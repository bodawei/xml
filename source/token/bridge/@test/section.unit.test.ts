/* Copyright ® 2018-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { ParameterEntityReferencePToken } from 'pToken';
import { MockSTokenSource } from 'pToken-test';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import * as peReference from '../../../pToken/token/parameterEntityReference';
import * as cdata from '../../cdata';
import * as conditional from '../../conditionalStart';
import { SectionStart, parseSection } from '../section';

describe('section (unit)', () => {
   let sectionStart: SectionStart;

   beforeEach(() => {
      sectionStart = {
         open: toSToken('<!['),
         openSpace: toSToken(' '),
         sectionType: toSToken('CDATA'),
         sectionTypeSpace: toSToken(' '),
      };
   });

   describe('parseSection()', () => {
      let mockSource: MockSTokenSource;
      let callback: Mock;
      let peRef: ParameterEntityReferencePToken;

      beforeEach(() => {
         peRef = new ParameterEntityReferencePToken({
            open: toSToken('%'),
         });
         callback = vi.fn();
         vi.spyOn(cdata, 'parseCdata').mockImplementation(
            (_1: any, start: any, cb: (x: any) => void) => {
               cb(start);
            },
         );
         vi.spyOn(conditional, 'parseConditional').mockImplementation(
            (_1: any, start: any, cb: (x: any) => void) => {
               cb(start);
            },
         );
         vi.spyOn(peReference, 'parseParameterEntityReference').mockImplementation(
            (_1: any, cb: (x: any) => void) => {
               cb(peRef);
            },
         );
      });

      it('delivers a section start for CDATA', () => {
         mockSource = new MockSTokenSource([
            [' ', 'space'],
            [MockSTokenSource.PEEK('C'), 'peekChar'],
            ['CDATA', 'word', ['[', '>']],
            [' ', 'space'],
         ]);

         parseSection(mockSource, sectionStart.open, callback);
         mockSource.respondInAsyncTime();

         expect(callback).toEqualRangeless(sectionStart);
      });

      it('delivers a section start for non-CDATA value', () => {
         mockSource = new MockSTokenSource([
            [' ', 'space'],
            [MockSTokenSource.PEEK('S'), 'peekChar'],
            ['SUPER', 'word', ['[', '>']],
            [' ', 'space'],
         ]);

         parseSection(mockSource, sectionStart.open, callback);
         mockSource.respondInAsyncTime();

         expect(callback).toEqualRangeless({
            open: toSToken('<!['),
            openSpace: toSToken(' '),
            sectionType: toSToken('SUPER'),
            sectionTypeSpace: toSToken(' '),
         });
      });

      it('delivers a section start with a parameter entity reference', () => {
         mockSource = new MockSTokenSource([
            [' ', 'space'],
            [MockSTokenSource.PEEK('%'), 'peekChar'],
            // parameter entity reference would
            [' ', 'space'],
         ]);

         parseSection(mockSource, sectionStart.open, callback);
         mockSource.respondInAsyncTime();

         expect(callback).toEqualRangeless({
            open: toSToken('<!['),
            openSpace: toSToken(' '),
            unexpanded: {
               peRef,
               propName: 'sectionType',
            },
         });
      });

      it('copes with EOF', () => {
         mockSource = new MockSTokenSource([undefined, undefined, undefined, undefined]);

         parseSection(mockSource, sectionStart.open, callback);
         mockSource.respondInAsyncTime();

         expect(callback).toEqualRangeless({
            open: toSToken('<!['),
         });
      });
   });
});
