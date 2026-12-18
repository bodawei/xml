/* Copyright ® 2016-2021 by 柏大衛. All rights reserved. */

import { SToken } from '@tiramisu-xml/basic';
import { DocTypeStartPToken } from 'token';

import { externalIdToSTokens } from '../common/externalIdToSTokens';
import { STokenArrayBuilder } from '../util/STokenArrayBuilder';

function docTypeStartToSTokens(pToken: DocTypeStartPToken): Array<SToken> {
   const builder = new STokenArrayBuilder();
   const externalTokens = externalIdToSTokens(pToken.externalId);

   builder.add(
      pToken.open,
      pToken.postOpenSpace,
      pToken.declType,
      pToken.postDeclTypeSpace,
      pToken.name,
      pToken.nameSpace,
      externalTokens,
      pToken.externalIdSpace,
      pToken.openSubset,
   );

   return builder.sTokenArray;
}

export { docTypeStartToSTokens };
