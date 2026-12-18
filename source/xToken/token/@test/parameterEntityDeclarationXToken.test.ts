/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import {
   CharRefPToken,
   ExternalIdP,
   ParameterEntityDeclarationPToken,
   ParameterEntityReferencePToken,
   TextPToken,
} from 'pToken';
import { ParameterEntityEndPToken, ParameterEntityStartPToken } from 'token';
import { describe, expect, it } from 'vitest';

import { cloneInstance } from '../../common/cloneInstance';
import { ParameterEntityEndXToken } from '../../marker/parameterEntityEndXToken';
import { ParameterEntityStartXToken } from '../../marker/parameterEntityStartXToken';
import { CharRefXToken } from '../charRefXToken';
import {
   PARAMETER_ENTITY_DECLARATION_XTOKEN,
   ParameterEntityDeclarationXToken,
} from '../parameterEntityDeclarationXToken';
import { ParameterEntityReferenceXToken } from '../parameterEntityReferenceXToken';
import { TextXToken } from '../textXToken';

describe('ParameterEntityDeclarationXToken()', () => {
   let pToken: ParameterEntityDeclarationPToken;

   beforeEach(() => {
      const otherRef = new ParameterEntityReferencePToken({
         name: toSToken('Ref0'),
         open: toSToken('&'),
      });
      pToken = new ParameterEntityDeclarationPToken({
         close: toSToken('>'),
         externalIdSpace: toSToken(' '),
         name: toSToken('entityName'),
         nameSpace: toSToken(' '),
         open: toSToken('&'),
         value: [
            new TextPToken({ text: toSToken('value') }),
            new TextPToken({ text: toSToken('two') }),
            new CharRefPToken({ digits: toSToken('65'), open: toSToken('&#') }),
            new ParameterEntityStartPToken(otherRef),
            new ParameterEntityReferencePToken({ name: toSToken('Ref1'), open: toSToken('&') }),
            new ParameterEntityReferencePToken({ name: toSToken('Ref2'), open: toSToken('&') }),
            new TextPToken({ text: toSToken('three') }),
            new ParameterEntityEndPToken(otherRef),
         ],
      });
   });

   it('constructs an entity declaration token with the name and value found in the PToken', () => {
      const result = new ParameterEntityDeclarationXToken(pToken);
      const modifiedResult = cloneInstance(result, {
         value: result.value.map((x) => {
            delete x.pToken;

            return x;
         }),
      });

      expect(modifiedResult).toEqual({
         externalId: undefined,
         name: 'entityName',
         pToken,
         type: PARAMETER_ENTITY_DECLARATION_XTOKEN,
         value: [
            new TextXToken('value'),
            new TextXToken('two'),
            new CharRefXToken('A'),
            new ParameterEntityStartXToken('Ref0'),
            new ParameterEntityReferenceXToken('Ref1'),
            new ParameterEntityReferenceXToken('Ref2'),
            new TextXToken('three'),
            new ParameterEntityEndXToken('Ref0'),
         ],
      });
   });

   it('constructs an entity declaration token with provided parameters', () => {
      const result = new ParameterEntityDeclarationXToken(
         'eName',
         [],
         { publicId: '', systemId: '' },
         'notation',
      );

      expect(result).toEqual({
         externalId: { publicId: '', systemId: '' },
         name: 'eName',
         type: PARAMETER_ENTITY_DECLARATION_XTOKEN,
         value: [],
      });
   });

   it('constructs an entity declaration token with blank values when no value is provided', () => {
      const result = new ParameterEntityDeclarationXToken('eName');

      expect(result).toEqual({
         externalId: undefined,
         name: 'eName',
         type: PARAMETER_ENTITY_DECLARATION_XTOKEN,
         value: [],
      });
   });

   it('returns a entity declaration with blank values when none are provided in the pToken', () => {
      pToken = new ParameterEntityDeclarationPToken({
         close: undefined,
         externalIdSpace: undefined,
         name: undefined,
         nameSpace: undefined,
         open: toSToken('&'),
         value: [],
      });

      const result = new ParameterEntityDeclarationXToken(pToken);

      expect(result).toEqual({
         externalId: undefined,
         name: '',
         pToken,
         type: PARAMETER_ENTITY_DECLARATION_XTOKEN,
         value: [],
      });
   });

   it('returns a entity declaration with an ExternalIdX', () => {
      pToken = new ParameterEntityDeclarationPToken({
         close: toSToken('>'),
         externalId: new ExternalIdP({
            externalType: toSToken('PUBLIC'),
            externalTypeSpace: toSToken(' '),
            public: {
               closeQuote: toSToken('"'),
               openQuote: toSToken('"'),
               value: [new TextPToken({ text: toSToken('foo') })],
            },
            publicSpace: toSToken(' '),
            system: {
               closeQuote: toSToken('"'),
               openQuote: toSToken('"'),
               value: [new TextPToken({ text: toSToken('bar') })],
            },
         }),
         externalIdSpace: toSToken(' '),
         name: toSToken('entityName'),
         nameSpace: toSToken(' '),
         open: toSToken('&'),
         value: [new TextPToken({ text: toSToken('value') })],
      });

      const result = new ParameterEntityDeclarationXToken(pToken);

      expect(result.externalId).toEqual({
         publicId: 'foo',
         systemId: 'bar',
      });
   });
});
