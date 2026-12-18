/* Copyright ® 2026 by 柏大衛. All rights reserved. */

function cloneInstance<T extends object>(source: T, changes?: Partial<T>): T {
   const copy = Object.create(Object.getPrototypeOf(source) as object | null) as T;

   return Object.assign(copy, source, changes);
}

export { cloneInstance };
