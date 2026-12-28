
/** 判斷值是否為 null 或 undefined */
export function isUnset<T>(val: T): val is Extract<T, null | undefined>
{
	return typeof val === 'undefined' || val === null
}

/** 判斷值不是 null 且不是 undefined */
export function isSet<T>(val: T): val is Exclude<T, null | undefined>
{
	return typeof val !== 'undefined' && val !== null
}

export default isUnset
