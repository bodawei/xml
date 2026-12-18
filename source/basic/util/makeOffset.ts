import { SToken } from '../sToken/sToken';
import { Offset } from '../util/offset';
import { getSTokenStartOffset } from './getSTokenStartOffset';
import { isSToken } from './isSToken';

function makeOffset(place?: Offset | SToken): Offset | undefined {
   if (isSToken(place)) {
      return getSTokenStartOffset(place);
   } else if (place) {
      return new Offset(place);
   }
}
export { makeOffset };
