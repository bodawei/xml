/* Copyright ® 2018-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { ContentModelP } from 'pToken';
import { describe, expect, it } from 'vitest';

import {
   ContentModelX,
   CpRepeat,
   CpType,
   isContentNameX,
   cloneContentModelX,
} from '../contentModelX';

describe('ContentModelX()', () => {
   let contentModelP: ContentModelP;

   beforeEach(() => {
      contentModelP = new ContentModelP({
         close: toSToken(')'),
         closeSpace: undefined,
         delimitedParticles: [
            {
               delimiter: toSToken('|'),
               delimiterSpace: toSToken(' '),
               particle: {
                  name: toSToken('one'),
                  nameSpace: toSToken(' '),
                  repeat: toSToken('*'),
                  repeatSpace: toSToken(' '),
               },
            },
            {
               delimiter: undefined,
               delimiterSpace: undefined,
               particle: {
                  name: toSToken('two'),
                  nameSpace: undefined,
                  repeat: undefined,
                  repeatSpace: undefined,
               },
            },
         ],
         open: toSToken('('),
         openSpace: toSToken(' '),
         repeat: undefined,
         repeatSpace: undefined,
      });
   });

   it('cloneContentModelX clones the existing', () => {
      const contentModel = cloneContentModelX({
         listType: CpType.CHOICE,
         particles: [
            {
               name: 'one',
               repeat: CpRepeat.ZEROPLUS,
            },
            {
               listType: CpType.CHOICE,
               particles: [
                  {
                     name: 'one',
                     repeat: CpRepeat.ZEROPLUS,
                  },
                  {
                     name: 'two',
                     repeat: CpRepeat.ONE,
                  },
               ],
               repeat: CpRepeat.ONE,
            },
         ],
         repeat: CpRepeat.ONE,
      });

      expect(contentModel).toEqual({
         listType: CpType.CHOICE,
         particles: [
            {
               name: 'one',
               repeat: CpRepeat.ZEROPLUS,
            },
            {
               listType: CpType.CHOICE,
               particles: [
                  {
                     name: 'one',
                     repeat: CpRepeat.ZEROPLUS,
                  },
                  {
                     name: 'two',
                     repeat: CpRepeat.ONE,
                  },
               ],
               repeat: CpRepeat.ONE,
            },
         ],
         repeat: CpRepeat.ONE,
      });
   });

   it('returns the particles', () => {
      const contentModel = new ContentModelX(contentModelP);

      expect(contentModel).toEqual({
         listType: CpType.CHOICE,
         particles: [
            {
               name: 'one',
               repeat: CpRepeat.ZEROPLUS,
            },
            {
               name: 'two',
               repeat: CpRepeat.ONE,
            },
         ],
         repeat: CpRepeat.ONE,
      });
   });

   it('returns a result if no entries', () => {
      contentModelP = new ContentModelP({
         delimitedParticles: [],
      });

      const contentModel = new ContentModelX(contentModelP);

      expect(contentModel).toEqual({
         listType: CpType.CHOICE,
         particles: [],
         repeat: CpRepeat.ONE,
      });
   });

   it('adds an entry with a blank name if no name', () => {
      contentModelP = new ContentModelP({
         delimitedParticles: [
            {
               delimiter: toSToken('|'),
               delimiterSpace: toSToken(' '),
               particle: {
                  name: toSToken('one'),
                  nameSpace: toSToken(' '),
                  repeat: toSToken('*'),
                  repeatSpace: toSToken(' '),
               },
            },
            {
               particle: {
                  name: undefined,
               },
            },
         ],
      });

      const contentModel = new ContentModelX(contentModelP);

      expect(contentModel).toEqual({
         listType: CpType.CHOICE,
         particles: [
            {
               name: 'one',
               repeat: CpRepeat.ZEROPLUS,
            },
            {
               name: '',
               repeat: CpRepeat.ONE,
            },
         ],
         repeat: CpRepeat.ONE,
      });
   });

   it('silently ignores entries without particles', () => {
      contentModelP = new ContentModelP({
         delimitedParticles: [
            {
               delimiter: toSToken('|'),
               delimiterSpace: toSToken(' '),
               particle: {
                  name: toSToken('one'),
                  nameSpace: toSToken(' '),
                  repeat: toSToken('*'),
                  repeatSpace: undefined,
               },
            },
            {
               particle: undefined,
            },
         ],
      });

      const contentModel = new ContentModelX(contentModelP);

      expect(contentModel).toEqual({
         listType: CpType.CHOICE,
         particles: [
            {
               name: 'one',
               repeat: CpRepeat.ZEROPLUS,
            },
         ],
         repeat: CpRepeat.ONE,
      });
   });

   it('silently ignores the absence of delimiters', () => {
      const contentModel = new ContentModelX(contentModelP);

      expect(contentModel).toEqual({
         listType: CpType.CHOICE,
         particles: [
            {
               name: 'one',
               repeat: CpRepeat.ZEROPLUS,
            },
            {
               name: 'two',
               repeat: CpRepeat.ONE,
            },
         ],
         repeat: CpRepeat.ONE,
      });
   });

   describe('listType', () => {
      it('sets a SEQUENCE list type using the first delimiter', () => {
         contentModelP = new ContentModelP({
            delimitedParticles: [
               {
                  delimiter: toSToken(','),
                  delimiterSpace: toSToken(' '),
                  particle: {
                     name: toSToken('one'),
                     nameSpace: toSToken(' '),
                     repeat: toSToken('*'),
                     repeatSpace: undefined,
                  },
               },
               {
                  particle: {
                     name: toSToken('two'),
                  },
               },
            ],
         });

         const contentModel = new ContentModelX(contentModelP);

         expect(contentModel).toEqual({
            listType: CpType.SEQUENCE,
            particles: [
               {
                  name: 'one',
                  repeat: CpRepeat.ZEROPLUS,
               },
               {
                  name: 'two',
                  repeat: CpRepeat.ONE,
               },
            ],
            repeat: CpRepeat.ONE,
         });
      });

      it('sets a CHOICE list type using the first delimiter', () => {
         contentModelP = new ContentModelP({
            delimitedParticles: [
               {
                  delimiter: toSToken('|'),
                  delimiterSpace: toSToken(' '),
                  particle: {
                     name: toSToken('one'),
                     nameSpace: toSToken(' '),
                     repeat: toSToken('*'),
                     repeatSpace: undefined,
                  },
               },
               {
                  particle: {
                     name: toSToken('two'),
                  },
               },
            ],
         });

         const contentModel = new ContentModelX(contentModelP);

         expect(contentModel).toEqual({
            listType: CpType.CHOICE,
            particles: [
               {
                  name: 'one',
                  repeat: CpRepeat.ZEROPLUS,
               },
               {
                  name: 'two',
                  repeat: CpRepeat.ONE,
               },
            ],
            repeat: CpRepeat.ONE,
         });
      });
   });

   describe('repeat', () => {
      it('sets a repeat type of "ONE" if nothing specified on input', () => {
         const contentModel = new ContentModelX(contentModelP);

         expect(contentModel).toEqual({
            listType: CpType.CHOICE,
            particles: [
               {
                  name: 'one',
                  repeat: CpRepeat.ZEROPLUS,
               },
               {
                  name: 'two',
                  repeat: CpRepeat.ONE,
               },
            ],
            repeat: CpRepeat.ONE,
         });
      });

      it('sets a repeat type of "ONE" if a junk repeat is found', () => {
         contentModelP = new ContentModelP(contentModelP, {
            repeat: toSToken('x'),
         });

         const contentModel = new ContentModelX(contentModelP);

         expect(contentModel).toEqual({
            listType: CpType.CHOICE,
            particles: [
               {
                  name: 'one',
                  repeat: CpRepeat.ZEROPLUS,
               },
               {
                  name: 'two',
                  repeat: CpRepeat.ONE,
               },
            ],
            repeat: CpRepeat.ONE,
         });
      });

      it('sets a repeat type of "ZEROPLUS" if "*" repeat is found', () => {
         contentModelP = new ContentModelP(contentModelP, {
            repeat: toSToken('*'),
         });

         const contentModel = new ContentModelX(contentModelP);

         expect(contentModel).toEqual({
            listType: CpType.CHOICE,
            particles: [
               {
                  name: 'one',
                  repeat: CpRepeat.ZEROPLUS,
               },
               {
                  name: 'two',
                  repeat: CpRepeat.ONE,
               },
            ],
            repeat: CpRepeat.ZEROPLUS,
         });
      });

      it('sets a repeat type of "ONEPLUS" if "+" repeat is found', () => {
         contentModelP = new ContentModelP(contentModelP, {
            repeat: toSToken('+'),
         });

         const contentModel = new ContentModelX(contentModelP);

         expect(contentModel).toEqual({
            listType: CpType.CHOICE,
            particles: [
               {
                  name: 'one',
                  repeat: CpRepeat.ZEROPLUS,
               },
               {
                  name: 'two',
                  repeat: CpRepeat.ONE,
               },
            ],
            repeat: CpRepeat.ONEPLUS,
         });
      });

      it('sets a repeat type of "ZEROONE" if "?" repeat is found', () => {
         contentModelP = new ContentModelP(contentModelP, {
            repeat: toSToken('?'),
         });

         const contentModel = new ContentModelX(contentModelP);

         expect(contentModel).toEqual({
            listType: CpType.CHOICE,
            particles: [
               {
                  name: 'one',
                  repeat: CpRepeat.ZEROPLUS,
               },
               {
                  name: 'two',
                  repeat: CpRepeat.ONE,
               },
            ],
            repeat: CpRepeat.ZEROONE,
         });
      });
   });

   describe('sublists', () => {
      it('converts embedded lists to embedded particles', () => {
         contentModelP = new ContentModelP({
            close: toSToken(')'),
            closeSpace: undefined,
            delimitedParticles: [
               {
                  delimiter: toSToken('|'),
                  delimiterSpace: toSToken(' '),
                  particle: new ContentModelP({
                     close: toSToken(')'),
                     delimitedParticles: [
                        {
                           delimiter: toSToken('|'),
                           particle: {
                              name: toSToken('one'),
                              repeat: toSToken('*'),
                           },
                        },
                        {
                           particle: new ContentModelP({
                              close: toSToken(')'),
                              delimitedParticles: [
                                 {
                                    delimiter: toSToken(','),
                                    particle: {
                                       name: toSToken('three'),
                                    },
                                 },
                                 {
                                    particle: {
                                       name: toSToken('four'),
                                       repeat: toSToken('?'),
                                    },
                                 },
                              ],
                              open: toSToken('('),
                              repeat: toSToken('+'),
                           }),
                        },
                     ],
                     open: toSToken('('),
                  }),
               },
               {
                  delimiter: undefined,
                  delimiterSpace: undefined,
                  particle: {
                     name: toSToken('two'),
                     nameSpace: undefined,
                     repeat: undefined,
                     repeatSpace: undefined,
                  },
               },
            ],
            open: toSToken('('),
            openSpace: toSToken(' '),
            repeat: undefined,
            repeatSpace: undefined,
         });

         const contentModel = new ContentModelX(contentModelP);

         expect(contentModel).toEqual({
            listType: CpType.CHOICE,
            particles: [
               {
                  listType: CpType.CHOICE,
                  particles: [
                     {
                        name: 'one',
                        repeat: CpRepeat.ZEROPLUS,
                     },
                     {
                        listType: CpType.SEQUENCE,
                        particles: [
                           {
                              name: 'three',
                              repeat: CpRepeat.ONE,
                           },
                           {
                              name: 'four',
                              repeat: CpRepeat.ZEROONE,
                           },
                        ],
                        repeat: CpRepeat.ONEPLUS,
                     },
                  ],
                  repeat: CpRepeat.ONE,
               },
               {
                  name: 'two',
                  repeat: CpRepeat.ONE,
               },
            ],
            repeat: CpRepeat.ONE,
         });
      });
   });

   describe('isContentNameX', () => {
      it('returns false if given a content model', () => {
         const contentModel = new ContentModelX(contentModelP);

         const result = isContentNameX(contentModel);

         expect(result).toEqual(false);
      });

      it('returns true if given a contentName', () => {
         const result = isContentNameX({
            name: 'foo',
            repeat: CpRepeat.ONE,
         });

         expect(result).toEqual(true);
      });

      it('returns false if given soemthing without a name, but with a particles', () => {
         const result = isContentNameX({
            listType: CpType.CHOICE,
            particles: [],
            repeat: CpRepeat.ONE,
         });

         expect(result).toEqual(false);
      });

      it('returns false if given soemthing a name, but with a listType', () => {
         const result = isContentNameX({
            listType: CpType.CHOICE,
            name: 'fred',
            repeat: CpRepeat.ONE,
         });

         expect(result).toEqual(false);
      });
   });
});
