/**
 * Created by user on 2018/4/19/019.
 */

import sortObjectKeys from 'sort-object-keys2';
import { enName, zhName } from '@novel-segment/postag/lib/i18n';
import { IWord } from '@novel-segment/types';

/** 調試資訊儲存鍵，掛載於詞元物件上的屬性名稱 */
//export const SYMBOL_DEBUG_KEY = Symbol.for('_debug');
export const SYMBOL_DEBUG_KEY = '_debug';

/**
 * 詞元除錯資訊結構
 *
 * 記錄詞元的轉換來源、除錯旗標與詞性別名等附加資訊。
 */
export type IWordDebugInfo<T extends IWordDebug = IWordDebug> = {
	/** 繁簡同義詞轉換旗標 */
	ZhtSynonymOptimizer?: boolean,
	/** 同義詞轉換旗標 */
	convertSynonym?: boolean,
	/** 由分詞過程自動建立的詞元旗標 */
	autoCreate?: boolean,

	/** 轉換前的原始詞元（深拷貝） */
	_source?: T & IWordDebug,

	/** 在詞語陣列中的索引位置 */
	index?: number,
	/** 英文詞性名稱 */
	ps_en?: string,

	[key: string]: any,
	[key: number]: any,
}

/**
 * 帶除錯資訊的詞元型別
 *
 * 於 IWord 擴充轉換前狀態（ow/op/ops/opp）、同步狀態（os）與詞性別名（ps/pp）等欄位。
 */
export type IWordDebug = IWord & {

	/** 合併此詞的子詞元列表 */
	m?: Array<IWordDebug | string>,

	/** 中文詞性名稱 */
	ps?: string,
	/** 詞性的十六進位表示 */
	pp?: string,

	/** 轉換前的原始詞形 */
	ow?: string,
	/** 轉換前的原始詞性 */
	op?: number,
	/** 轉換前的原始詞性名稱 */
	ops?: string,
	/** 轉換前的原始詞性十六進位表示 */
	opp?: string,

	/** 原始同步狀態標記 */
	os?: boolean,

	[SYMBOL_DEBUG_KEY]?: IWordDebugInfo<IWordDebug>,
}

/**
 * 清除詞元的除錯資訊
 *
 * 刪除除錯附加欄位，僅保留 w、p、f；或以克隆方式僅回傳核心欄位。
 */
// @ts-ignore
export function clearTokemDebug(data: IWordDebugInfo, returnClone?: false): data is IWord
export function clearTokemDebug(data: IWordDebugInfo, returnClone?: true): IWord
export function clearTokemDebug(data: IWordDebugInfo, returnClone?: boolean): IWord
{
	if (returnClone)
	{
		return {
			w: data.w,
			p: data.p,
			f: data.f,
		};
	}

	for (let k in data)
	{
		if (k !== 'w' && k !== 'p' && k !== 'f')
		{
			delete data[k];
		}
	}

	delete data[SYMBOL_DEBUG_KEY];

	return data as IWord;
}

/**
 * 寫入詞元除錯資訊
 *
 * 將 attr 合併至詞元的除錯資訊欄位；returnToken 為 true 時回傳詞元本身，否則回傳除錯資訊。
 */
export function debugToken<T extends IWordDebug, U extends IWordDebugInfo>(data: T,
	attr: U & IWordDebugInfo,
	returnToken: true, ...argv
): T
export function debugToken<T extends IWordDebug, U extends IWordDebugInfo>(data: T,
	attr?: U & IWordDebugInfo,
	returnToken?: boolean, ...argv
): U & IWordDebugInfo
export function debugToken<T extends IWordDebug, U extends IWordDebugInfo>(data: T,
	attr?: U & IWordDebugInfo,
	returnToken?: boolean, ...argv
)
{
	if (attr)
	{
		data[SYMBOL_DEBUG_KEY] = Object.assign(data[SYMBOL_DEBUG_KEY] || {}, attr);
	}

	if (returnToken)
	{
		return data;
	}

	return (data[SYMBOL_DEBUG_KEY] || {}) as IWordDebugInfo;
}

/**
 * 為詞元陣列批次附加索引與詞性別名等除錯資訊
 *
 * 有詞性者直接補寫別名，僅有合併子詞者遞迴處理子詞元。
 */
export function debug_token<T extends IWordDebug>(ks: Array<T>, returnSource?: boolean): Array<T | IWordDebug>
{
	let ks2: Array<T | IWordDebug> = [];

	// @ts-ignore
	ks.map(function (v, index)
	{
		//v.index = index;

		// @ts-ignore
		debugToken(v, {
			index,
		});

		if (v.p)
		{
			// @ts-ignore
			token_add_info(v);
		}
		else if (v.m)
		{
			// @ts-ignore
			v.m.map(token_add_info);
		}
		else
		{
			// @ts-ignore
			ks2.push(v);
		}
	});

	return returnSource ? ks : ks2;
}

/**
 * 補寫詞元的詞性別名欄位
 *
 * 依詞性代碼填入中文／英文名稱與十六進位表示，並遞迴處理子詞元與轉換來源。
 */
export function token_add_info<T extends IWordDebug>(v: T)
{
	if (v.p)
	{
		v.ps = zhName(v.p);
		//v.ps_en = POSTAG.enName(v.p);

		let debug = debugToken(v, {
			ps_en: enName(v.p),
		});

		v.pp = toHex(v.p);

		if (v.op)
		{
			v.ops = zhName(v.op);
			v.opp = toHex(v.op);
		}

		if (v.m)
		{
			v.m.map(function (v)
			{
				if (typeof v === 'string')
				{
					return v;
				}

				return token_add_info(v);
			});
		}

		if (debug._source)
		{
			token_add_info(debug._source);
		}
	}

	if (v)
	{
		sortObjectKeys(v, {
			keys: [
				'w',
				'p',
				'f',

				'ps',
				'pp',

				'ow',
				'op',
				'ops',
				'opp',

				'os',
			],

			useSource: true,
		});
	}

	return v;
}

/**
 * 將詞性位元數值轉為 4 碼大寫十六進位字串（如 0x4000）
 */
export function toHex(p: number)
{
	return '0x' + p
		.toString(16)
		.padStart(4, '0')
		.toUpperCase()
		;
}


