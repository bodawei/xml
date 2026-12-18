/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { ElementEmptyPToken } from 'token';
import { describe, expect, it, vi, type Mock } from 'vitest';

import { AttributeX, cloneAttributeX } from '../../common/attributeX';
import { ElementEmptyXToken, ELEMENT_EMPTY_XTOKEN } from '../elementEmptyXToken';

vi.mock('../../common/attributeX');

describe('ElementEmptyXToken (unit)', () => {
   let elementEmptyPToken: ElementEmptyPToken;

   beforeEach(() => {
      elementEmptyPToken = new ElementEmptyPToken({
         attributes: [{}],
         close: toSToken('>'),
         name: toSToken('elemName'),
         nameSpace: toSToken(' '),
         open: toSToken('<'),
      });

      (cloneAttributeX as Mock).mockReturnValue({ name: 'clonedAttr' });
   });

   it('constructs with a string and attributes', () => {
      const result = new ElementEmptyXToken('foo', [
         {
            name: 'attr',
            value: [],
         },
      ]);

      expect(result).toEqual({
         attributes: [{ name: 'clonedAttr' }],
         name: 'foo',
         type: ELEMENT_EMPTY_XTOKEN,
      });
   });

   it('constructs with just a string for the name', () => {
      const result = new ElementEmptyXToken('foo');

      expect(result).toEqual({
         attributes: [],
         name: 'foo',
         type: ELEMENT_EMPTY_XTOKEN,
      });
   });

   it('asks the attribute system to provide the attributes', () => {
      new ElementEmptyXToken(elementEmptyPToken);

      expect(AttributeX).toHaveBeenCalledWith({});
   });

   it('returns a token with the expected fields defined', () => {
      (AttributeX as Mock).mockImplementation(function () {
         return { name: 'foo', value: [] };
      });

      const token = new ElementEmptyXToken(elementEmptyPToken);

      expect(token).toMatchObject({
         attributes: [{ name: 'foo', value: [] }],
         name: 'elemName',
         pToken: elementEmptyPToken,
      });
   });

   it('returns a token with an empty string if no name was found', () => {
      elementEmptyPToken = new ElementEmptyPToken({
         close: toSToken('>'),
         nameSpace: toSToken(' '),
         open: toSToken('<'),
         openSpace: toSToken(' '),
      });

      const token = new ElementEmptyXToken(elementEmptyPToken);

      expect(token.name).toEqual('');
   });
});
