/**
 * 分詞選項處理模組
 *
 * 合併分詞操作的選項與預設值。
 */

import { IOptionsDoSegment } from '../types';
import { defaultOptionsDoSegment } from '../defaults';

/**
 * 取得分詞操作的合併選項
 *
 * 將傳入的選項與預設選項合併，優先順序為：
 * 1. 傳入的 options（最高優先權）
 * 2. 分詞器的 optionsDoSegment
 * 3. defaultOptionsDoSegment（最低優先權）
 *
 * @template T - 選項類型
 * @param {T} options - 傳入的選項
 * @param {any} optionsDoSegment - 分詞器的預設選項
 * @returns {T} 合併後的選項
 */
export function getOptionsDoSegment<T extends IOptionsDoSegment>(options: T, optionsDoSegment: any): T
{
	return Object.assign({},
		defaultOptionsDoSegment,
		optionsDoSegment,
		options,
	);
}
