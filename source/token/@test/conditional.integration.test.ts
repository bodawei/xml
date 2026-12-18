/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { STokenSource, SToken, toSToken } from '@tiramisu-xml/basic';
import { ParameterEntityReferencePToken } from 'pToken';
import { beforeEach, describe, expect, it } from 'vitest';

import { SectionStart } from '../bridge/section';
import {
   ConditionalStartPToken,
   parseConditional,
   resumeParseConditional,
} from '../conditionalStart';

describe('conditional (integration)', () => {
   let source: STokenSource;
   let sectionStart: SectionStart;

   beforeEach(() => {
      source = new STokenSource();
      sectionStart = {
         open: toSToken('<!['),
         sectionType: toSToken('IGNORE'),
      };
   });

   describe('parse()', () => {
      it('parses an IGNORE with embedded values', () =>
         new Promise<void>((done) => {
            const expected = new ConditionalStartPToken({
               open: toSToken('<!['),
               sectionType: toSToken('IGNORE'),
               bracket: toSToken('['),
            });
            source.addText('[blah<![two<![three]]>four]]>]]>');

            parseConditional(source, sectionStart, (result) => {
               expect(result).toEqualRangeless(expected);
               done();
            });
         }));
   });

   describe('resumeParseConditional()', () => {
      it('adds section type and bracket', () =>
         new Promise<void>((done) => {
            const start = new ConditionalStartPToken({
               open: toSToken('<!['),
               openSpace: toSToken(' '),
               unexpanded: {
                  peRef: new ParameterEntityReferencePToken({ open: toSToken('%') }),
                  propName: 'sectionType',
               },
            });
            const expected = new ConditionalStartPToken({
               open: toSToken('<!['),
               openSpace: toSToken('  '),
               sectionType: toSToken('blah'),
               sectionTypeSpace: toSToken(' '),
               bracket: toSToken('['),
               unexpanded: {
                  peRef: new ParameterEntityReferencePToken({ open: toSToken('%') }),
                  propName: 'sectionType',
               },
            });
            source.addText(' blah [<![two<![three]]>four]]>]]>');

            resumeParseConditional(source, start, (result) => {
               expect(result).toEqualRangeless(expected);
               done();
            });
         }));

      it('adds bracket', () =>
         new Promise<void>((done) => {
            const start = new ConditionalStartPToken({
               open: toSToken('<!['),
               openSpace: toSToken(' '),
               sectionType: toSToken('blah'),
               sectionTypeSpace: toSToken(' '),
               unexpanded: {
                  peRef: new ParameterEntityReferencePToken({ open: toSToken('%') }),
                  propName: 'sectionType',
                  secondPropName: 'bracket',
               },
            });
            source.addText('\t[<![two<![three]]>four]]>]]>');

            resumeParseConditional(source, start, (result) => {
               expect(result).toEqualRangeless(
                  new ConditionalStartPToken({
                     open: toSToken('<!['),
                     openSpace: toSToken(' '),
                     sectionType: toSToken('blah'),
                     sectionTypeSpace: toSToken(' \t'),
                     bracket: toSToken('['),
                     unexpanded: {
                        peRef: new ParameterEntityReferencePToken({ open: toSToken('%') }),
                        propName: 'sectionType',
                        secondPropName: 'bracket',
                     },
                  }),
               );
               done();
            });
         }));
   });
});
