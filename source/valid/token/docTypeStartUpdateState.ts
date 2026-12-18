/* Copyright ® 2021 by 柏大衛. All rights reserved. */

import { strOrBlank } from '@tiramisu-xml/basic';
import { DocTypeStartPToken } from 'token';

import { ValidityState } from '../common/validityState';

function docTypeStartUpdateState(
   docTypePToken: DocTypeStartPToken,
   state: ValidityState,
): ValidityState {
   const docTypeName = strOrBlank(docTypePToken.name);

   return new ValidityState(state, {
      docType: docTypeName,
      dtdContext: {
         ...state.dtdContext,
         enclosingStack: [...state.dtdContext.enclosingStack, docTypePToken],
      },
      hasExternalSubset: !!docTypePToken.externalId,
   });
}

export { docTypeStartUpdateState };
