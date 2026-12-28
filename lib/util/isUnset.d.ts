/** 判斷值是否為 null 或 undefined */
export declare function isUnset<T>(val: T): val is Extract<T, null | undefined>;
/** 判斷值不是 null 且不是 undefined */
export declare function isSet<T>(val: T): val is Exclude<T, null | undefined>;
export default isUnset;
