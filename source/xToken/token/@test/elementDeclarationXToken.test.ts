/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { ContentModelP, ElementDeclarationPToken } from 'pToken';
import { describe, expect, it } from 'vitest';

import { CpRepeat, CpType } from '../../common/contentModelX';
import {
   ELEMENT_DECLARATION_XTOKEN,
   ContentSpecType,
   ElementDeclarationXToken,
} from '../elementDeclarationXToken';

describe('ElementDeclarationXToken', () => {
   it('returns an element declaration token built from a PToken', () => {
      const elementDeclaration = new ElementDeclarationPToken({
         close: toSToken('>'),
         contentSpec: toSToken('ANY'),
         declType: toSToken('ELEMENT'),
         declTypeSpace: toSToken(' '),
         name: toSToken('elementName'),
         nameSpace: toSToken(' '),
         open: toSToken('<!'),
         openSpace: undefined,
      });

      const result = new ElementDeclarationXToken(elementDeclaration);

      expect(result).toEqual({
         contentModel: undefined,
         contentSpec: 'ANY',
         name: 'elementName',
         pToken: elementDeclaration,
         type: ELEMENT_DECLARATION_XTOKEN,
      });
   });

   it('returns an element declaration token built from a PToken that is EMPTY', () => {
      const elementDeclaration = new ElementDeclarationPToken({
         close: toSToken('>'),
         contentSpec: toSToken('EMPTY'),
         declType: toSToken('ELEMENT'),
         declTypeSpace: toSToken(' '),
         name: toSToken('elementName'),
         nameSpace: toSToken(' '),
         open: toSToken('<!'),
         openSpace: undefined,
      });

      const result = new ElementDeclarationXToken(elementDeclaration);

      expect(result).toEqual({
         contentModel: undefined,
         contentSpec: 'EMPTY',
         name: 'elementName',
         pToken: elementDeclaration,
         type: ELEMENT_DECLARATION_XTOKEN,
      });
   });

   it('returns an element declaration token with blank values if none in the PToken', () => {
      const elementDeclaration = new ElementDeclarationPToken({
         open: toSToken('<!'),
         openSpace: undefined,
      });

      const result = new ElementDeclarationXToken(elementDeclaration);

      expect(result).toEqual({
         contentModel: undefined,
         contentSpec: 'ANY',
         name: '',
         pToken: elementDeclaration,
         type: ELEMENT_DECLARATION_XTOKEN,
      });
   });

   it('returns an element declaration token with contentModel if there is a namelist', () => {
      const elementDeclaration = new ElementDeclarationPToken({
         close: toSToken('>'),
         contentModel: new ContentModelP({ open: toSToken('('), repeat: toSToken('+') }),
         declType: toSToken('ELEMENT'),
         declTypeSpace: toSToken(' '),
         name: toSToken('elementName'),
         nameSpace: toSToken(' '),
         open: toSToken('<!'),
         openSpace: undefined,
      });

      const result = new ElementDeclarationXToken(elementDeclaration);

      expect(result).toEqual({
         contentModel: {
            listType: CpType.CHOICE,
            particles: [],
            repeat: CpRepeat.ONEPLUS,
         },
         contentSpec: 'ELEMENT',
         name: 'elementName',
         pToken: elementDeclaration,
         type: ELEMENT_DECLARATION_XTOKEN,
      });
   });

   it('returns an element declaration token with mixed type with an adjusted #PCDATA entry', () => {
      const elementDeclaration = new ElementDeclarationPToken({
         close: toSToken('>'),
         contentModel: new ContentModelP({
            delimitedParticles: [
               {
                  particle: { name: toSToken('#pcdata') },
               },
               {
                  particle: { name: toSToken('foo') },
               },
            ],
            open: toSToken('('),
            repeat: toSToken('+'),
         }),
         declType: toSToken('ELEMENT'),
         declTypeSpace: toSToken(' '),
         name: toSToken('elementName'),
         nameSpace: toSToken(' '),
         open: toSToken('<!'),
         openSpace: undefined,
      });

      const result = new ElementDeclarationXToken(elementDeclaration);

      expect(result).toEqual({
         contentModel: {
            listType: CpType.CHOICE,
            particles: [
               { name: '#PCDATA', repeat: 'ONE' },
               { name: 'foo', repeat: 'ONE' },
            ],
            repeat: CpRepeat.ONEPLUS,
         },
         contentSpec: 'MIXED',
         name: 'elementName',
         pToken: elementDeclaration,
         type: ELEMENT_DECLARATION_XTOKEN,
      });
   });

   it('returns an element declaration when provided with specific parameters', () => {
      const result = new ElementDeclarationXToken('one', ContentSpecType.ELEMENT, {
         listType: CpType.CHOICE,
         particles: [],
         repeat: CpRepeat.ZEROPLUS,
      });

      expect(result).toEqual({
         contentModel: {
            listType: CpType.CHOICE,
            particles: [],
            repeat: CpRepeat.ZEROPLUS,
         },
         contentSpec: 'ELEMENT',
         name: 'one',
         type: ELEMENT_DECLARATION_XTOKEN,
      });
   });

   it('returns a notation declaration when called with minimal parameters', () => {
      const result = new ElementDeclarationXToken('one');

      expect(result).toEqual({
         contentModel: undefined,
         contentSpec: 'ANY',
         name: 'one',
         type: ELEMENT_DECLARATION_XTOKEN,
      });
   });

   it('ignores the provided contentSpec type if there is a content model provided', () => {
      const result = new ElementDeclarationXToken('one', ContentSpecType.ANY, {
         listType: CpType.CHOICE,
         particles: [],
         repeat: CpRepeat.ZEROPLUS,
      });

      expect(result).toEqual({
         contentModel: {
            listType: CpType.CHOICE,
            particles: [],
            repeat: CpRepeat.ZEROPLUS,
         },
         contentSpec: ContentSpecType.ELEMENT,
         name: 'one',
         type: ELEMENT_DECLARATION_XTOKEN,
      });
   });

   it('ignores the provided contentSpec type if there is a content model for a mixed type is provided', () => {
      const result = new ElementDeclarationXToken('one', ContentSpecType.ANY, {
         listType: CpType.CHOICE,
         particles: [
            {
               name: '#PCDATA',
               repeat: CpRepeat.ZEROPLUS,
            },
         ],
         repeat: CpRepeat.ZEROPLUS,
      });

      expect(result).toEqual({
         contentModel: {
            listType: CpType.CHOICE,
            particles: [
               {
                  name: '#PCDATA',
                  repeat: CpRepeat.ZEROPLUS,
               },
            ],
            repeat: CpRepeat.ZEROPLUS,
         },
         contentSpec: ContentSpecType.MIXED,
         name: 'one',
         type: ELEMENT_DECLARATION_XTOKEN,
      });
   });

   it('returns an element declaration token with mixed type with duplicate #PCDATA entries removed', () => {
      const elementDeclaration = new ElementDeclarationPToken({
         close: toSToken('>'),
         contentModel: new ContentModelP({
            delimitedParticles: [
               {
                  particle: { name: toSToken('foo') },
               },
               {
                  particle: { name: toSToken('#pcdata') },
               },
               {
                  particle: { name: toSToken('#PCData') },
               },
            ],
            open: toSToken('('),
            repeat: toSToken('+'),
         }),
         declType: toSToken('ELEMENT'),
         declTypeSpace: toSToken(' '),
         name: toSToken('elementName'),
         nameSpace: toSToken(' '),
         open: toSToken('<!'),
         openSpace: undefined,
      });

      const result = new ElementDeclarationXToken(elementDeclaration);

      expect(result).toEqual({
         contentModel: {
            listType: CpType.CHOICE,
            particles: [
               { name: '#PCDATA', repeat: 'ONE' },
               { name: 'foo', repeat: 'ONE' },
            ],
            repeat: CpRepeat.ONEPLUS,
         },
         contentSpec: 'MIXED',
         name: 'elementName',
         pToken: elementDeclaration,
         type: ELEMENT_DECLARATION_XTOKEN,
      });
   });
});
