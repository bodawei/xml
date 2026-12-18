import { Problem } from '@tiramisu-xml/basic';
import { strOrBlank } from '@tiramisu-xml/basic';
import { PARAMETER_ENTITY_REFERENCE_PTOKEN, ParameterEntityReferencePToken } from 'pToken';
import {
   ElidedEntityDeclarationPToken,
   EntityValuePToken,
   ParameterEntityStartPToken,
   ParameterEntityEndPToken,
} from 'token';

import { ExpandParams } from '../types';
import { addProtoReplacementText } from './addProtoReplacementText';
import { EntityContextStack } from './EntityContextStack';
import { EntityDetails } from './EntityDetails';

interface ExpandedResult {
   newValue: EntityValuePToken;
   byproducts: Array<Problem | ElidedEntityDeclarationPToken>;
}

/*
 * Simply sweep through an EntityValuePToken and return any ParameterEntityInfo's
 * found that do not already have replacement text in thedetails.
 */
function entitiesWithoutReplacementText(
   value: EntityValuePToken,
   entityDetails: EntityDetails,
): Array<ParameterEntityReferencePToken> {
   const withoutRT: Array<ParameterEntityReferencePToken> = [];

   for (const subToken of value) {
      if (subToken.type === PARAMETER_ENTITY_REFERENCE_PTOKEN) {
         const elementName = strOrBlank(subToken.name);
         const details = entityDetails.getPEDetails(elementName);

         if (details && !details.protoReplacementText) {
            withoutRT.push(subToken);
         }
      }
   }

   return withoutRT;
}

/*
 * When we get here, we are assured that all parameter entities have been loaded
 * and expanded. Thus, we can finally expand the entity value
 *
 * Important notes:
 *   - An entity that can't be loaded for some reason will be expanded to ''
 *   - An entity reference to a missing declaration will be left unchanged
 */
function expandValue(
   value: EntityValuePToken,
   expandParams: ExpandParams,
   entityContextStack: EntityContextStack,
   byproducts: Array<Problem | ElidedEntityDeclarationPToken>,
   expanded: (result: ExpandedResult) => void,
): void {
   const newValue: EntityValuePToken = [];

   for (const element of value) {
      if (element.type === PARAMETER_ENTITY_REFERENCE_PTOKEN) {
         const entryName = strOrBlank(element.name);
         const details = expandParams.entityDetails.getPEDetails(entryName);

         if (details) {
            // §4.1.0: Well-formedness constraint: No Recursion
            //    A parsed entity must not contain a recursive reference to itself,
            //    either directly or indirectly.
            if (entityContextStack.hasName(element)) {
               newValue.push(element);
            } else {
               newValue.push(
                  new ParameterEntityStartPToken(element),
                  ...details.protoReplacementText!, // eslint-disable-line @typescript-eslint/no-non-null-assertion
                  new ParameterEntityEndPToken(element),
               );
            }
            continue;
         }
      }

      newValue.push(element);
   }

   expanded({ newValue, byproducts });
}

/*
 * Given an entity value (either general or parameter) (which is, for reminder, a collection
 * of text, charRef, parameter entity references, and param entity start/stop tokens),  examine
 * all the references and replace them with start/stop pairs and the contents of the referenced
 * tokens.  Return a copy of the expanded value along with any errors that might have happend
 * while doing that.
 *
 * Note: This will modify the epandParams.entityDetails with the EntityValuePTokens
 * of any external parameter entities that this retrieved.
 */
function expandEntityValue(
   value: EntityValuePToken,
   expandParams: ExpandParams,
   entityContextStack: EntityContextStack,
   expanded: (result: ExpandedResult) => void,
): void {
   const byproducts: Array<Problem | ElidedEntityDeclarationPToken> = [];
   const entitiesWithoutRT = entitiesWithoutReplacementText(value, expandParams.entityDetails);
   let remainingEntities = entitiesWithoutRT.length;

   if (remainingEntities === 0) {
      expandValue(value, expandParams, entityContextStack, [], expanded);
      return;
   }

   for (const reference of entitiesWithoutRT) {
      // eslint-disable-next-line no-loop-func
      addProtoReplacementText(reference, expandParams, entityContextStack, (addResult) => {
         byproducts.push(...addResult.byproducts);
         remainingEntities--;

         if (remainingEntities === 0) {
            expandValue(value, expandParams, entityContextStack, byproducts, expanded);
         }
      });
   }
}

export { ExpandParams, expandEntityValue };
