/**
 * Created by user on 2018/4/17/017.
 */

import { debug_token, IWordDebug, IWordDebugInfo, toHex, token_add_info } from './debug';
import { inspect, InspectOptions } from 'util';

export { IWordDebug, IWordDebugInfo, debug_token, toHex, token_add_info }

/**
 * 以 inspect 格式化除錯參數陣列（預設啟用色彩）
 */
export function debug_inspect(argv: any[], options: InspectOptions = {})
{
	options = Object.assign({
		colors: true,
	}, options);

	return argv.map(function (b)
	{
		return inspect(b, options);
	}, []);
}

/** 以彩色 inspect 格式輸出除錯訊息 */
export function debug(...argv)
{
	return console.log(...debug_inspect(argv));
}

/** 以自訂 inspect 選項輸出除錯訊息 */
export function debug_options(argv: any[], options?: InspectOptions)
{
	return console.log(...debug_inspect(argv, options));
}

/**
 * 檢查 n 是否帶有 argv 中任一位元遮罩（任一命中即回傳該命中值，全未命中回傳 0）
 *
 * 未傳入遮罩時直接回傳 n 本身。
 */
export function hexAndAny(n: number, p?: number, ...argv: number[]): number
export function hexAndAny(n: number, ...argv: number[])
{
	if (!argv.length)
	{
		return n;
	}

	for (let v of argv)
	{
		let r = (n & v);

		if (r)
		{
			return r;
		}
	}

	return 0;
}

/**
 * 檢查 n 是否同時帶有全部 argv 位元遮罩（全數命中回傳命中組合，任一未命中回傳 0）
 *
 * 未傳入遮罩時直接回傳 n 本身。
 */
export function hexAnd(n: number, p?: number, ...argv: number[]): number
export function hexAnd(n: number, ...argv: number[])
{
	if (argv.length)
	{
		let r = 0;

		for (let v of argv)
		{
			let p = n & v;

			if (!p)
			{
				return 0;
			}

			r |= v;
		}

		return r;
	}

	return n;
}

/** 將 argv 的位元遮罩全部疊加（OR）到 n 上 */
export function hexOr(n: number, p?: number, ...argv: number[]): number
export function hexOr(n: number, ...argv: number[])
{
	for (let v of argv)
	{
		n |= v;
	}

	return n;
}

//let p = hexAnd(0x6000 | 0x8000, 0x2000, 0x4000)
//debug(p, toHex(p));
