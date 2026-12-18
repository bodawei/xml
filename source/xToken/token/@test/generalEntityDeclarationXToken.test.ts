/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import {
   CharRefPToken,
   ExternalIdP,
   GeneralEntityDeclarationPToken,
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
   GeneralEntityDeclarationXToken,
   GENERAL_ENTITY_DECLARATION_XTOKEN,
} from '../generalEntityDeclarationXToken';
import { ParameterEntityReferenceXToken } from '../parameterEntityReferenceXToken';
import { TextXToken } from '../textXToken';

describe('GeneralEntityDeclarationXToken()', () => {
   let pToken: GeneralEntityDeclarationPToken;

   beforeEach(() => {
      const otherRef = new ParameterEntityReferencePToken({
         name: toSToken('Ref0'),
         open: toSToken('&'),
      });
      pToken = new GeneralEntityDeclarationPToken({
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
      const result = new GeneralEntityDeclarationXToken(pToken);
      const modifiedResult = cloneInstance(result, {
         value: result.value.map((x) => {
            delete x.pToken;

            return x;
         }),
      });

      expect(modifiedResult).toEqual({
         externalId: undefined,
         name: 'entityName',
         notationDataName: undefined,
         pToken,
         type: GENERAL_ENTITY_DECLARATION_XTOKEN,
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
      const result = new GeneralEntityDeclarationXToken(
         'eName',
         [],
         { publicId: '', systemId: '' },
         'notation',
      );

      expect(result).toEqual({
         externalId: { publicId: '', systemId: '' },
         name: 'eName',
         notationDataName: 'notation',
         type: GENERAL_ENTITY_DECLARATION_XTOKEN,
         value: [],
      });
   });

   it('constructs an entity declaration token with blank values when no value is provided', () => {
      const result = new GeneralEntityDeclarationXToken('eName');

      expect(result).toEqual({
         externalId: undefined,
         name: 'eName',
         notationDataName: undefined,
         type: GENERAL_ENTITY_DECLARATION_XTOKEN,
         value: [],
      });
   });

   it('returns a entity declaration with blank values when none are provided in the pToken', () => {
      pToken = new GeneralEntityDeclarationPToken({
         close: undefined,
         externalIdSpace: undefined,
         name: undefined,
         nameSpace: undefined,
         nDataName: undefined,
         open: toSToken('&'),
         value: [],
      });

      const result = new GeneralEntityDeclarationXToken(pToken);

      expect(result).toEqual({
         externalId: undefined,
         name: '',
         notationDataName: undefined,
         pToken,
         type: GENERAL_ENTITY_DECLARATION_XTOKEN,
         value: [],
      });
   });

   it('returns a entity declaration with an ExternalIdX', () => {
      pToken = new GeneralEntityDeclarationPToken({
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

      const result = new GeneralEntityDeclarationXToken(pToken);

      expect(result.externalId).toEqual({
         publicId: 'foo',
         systemId: 'bar',
      });
   });

   it('returns a entity declaration with a notation declaration', () => {
      pToken = new GeneralEntityDeclarationPToken({
         close: toSToken('>'),
         name: toSToken('entityName'),
         nameSpace: toSToken(' '),
         nDataName: toSToken('foo'),
         open: toSToken('&'),
         value: [new TextPToken({ text: toSToken('value') })],
      });

      const result = new GeneralEntityDeclarationXToken(pToken);

      expect(result).toEqual({
         externalId: undefined,
         name: 'entityName',
         notationDataName: 'foo',
         pToken,
         type: GENERAL_ENTITY_DECLARATION_XTOKEN,
         value: [new TextXToken(new TextPToken({ text: toSToken('value') }))],
      });
   });
});
