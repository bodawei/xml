/* Copyright ® 2018-2026 by 柏大衛. All rights reserved. */

import { describe, expect, it } from 'vitest';

import { ExternalSubsetStartToken, EXTERNAL_SUBSET_START_TOKEN } from '../externalSubsetStart';

describe('ExternalSubsetStart (unit)', () => {
   describe('ExternalSubsetStartToken', () => {
      it('has a type property', () => {
         const token = new ExternalSubsetStartToken();

         expect(token.type).toEqual(EXTERNAL_SUBSET_START_TOKEN);
      });
   });

   describe('INTERNAL_SUBSET_START_TOKEN', () => {
      it('has a value', () => {
         expect(EXTERNAL_SUBSET_START_TOKEN).toEqual('EXTERNAL_SUBSET_START_TOKEN');
      });
   });
});
