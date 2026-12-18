/* Copyright ® 2020-2026 by 柏大衛. All rights reserved. */

import { EntityId } from '@tiramisu-xml/basic';
import { toSToken } from '@tiramisu-xml/basic';
import { CharRefPToken, ParameterEntityReferencePToken, TextPToken } from 'pToken';
import { ParameterEntityStartPToken, ParameterEntityEndPToken } from 'token';
import { describe, expect, it } from 'vitest';

import { entityValueToSTokenSource } from '../entityValueToSTokenSource';

describe('entityValueToSTokenSource() (unit)', () => {
   it('returns an empty STokenSource when given an empty EntityValuePToken', () =>
      new Promise<void>((done) => {
         const result = entityValueToSTokenSource([], new EntityId());

         result.extract('all', (stoken) => {
            expect(stoken).toBeUndefined();
            done();
         });
      }));

   it('returns the text contents of a text token', () =>
      new Promise<void>((done) => {
         const result = entityValueToSTokenSource(
            [new TextPToken({ text: toSToken('wowzers') })],
            new EntityId(),
         );

         result.extract('all', (stoken) => {
            expect(stoken!.str).toEqual('wowzers');
            done();
         });
      }));

   it('returns only the text portions of all the values in the EntityValuePToken', () =>
      new Promise<void>((done) => {
         const otherPERef = new ParameterEntityReferencePToken({
            open: toSToken('&'),
            name: toSToken('two'),
            close: toSToken(';'),
            nameSpace: undefined,
            openSpace: undefined,
         });
         const result = entityValueToSTokenSource(
            [
               new CharRefPToken({ open: toSToken('&#'), digits: toSToken('65'), charCode: 65 }),
               new TextPToken({ text: toSToken('one') }),
               new ParameterEntityReferencePToken({
                  open: toSToken('&'),
                  name: toSToken('two'),
                  close: toSToken(';'),
                  nameSpace: undefined,
                  openSpace: undefined,
               }),
               new ParameterEntityStartPToken(otherPERef),
               new TextPToken({ text: toSToken('three') }),
               new ParameterEntityEndPToken(otherPERef),
            ],
            new EntityId(),
         );

         result.extract('all', (stoken) => {
            expect(stoken!.str).toEqual('Aonethree');
            done();
         });
      }));
});
