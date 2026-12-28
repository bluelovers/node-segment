/**
 * CLI Core - CLI 核心邏輯，用於分詞測試
 *
 * @module novel-segment-cli/core
 */

/** ============================================================================= */
/** Module Imports Section */
/** ============================================================================= */

import { readFileSync, writeFileSync } from 'fs-extra';
import { join } from 'upath2';
import { IWordDebug } from '../lib/util/debug';
import { demoSegmentCacheCore } from '../test/lib/demo.cache.core';
import { TableDict } from '@novel-segment/table-dict';
import { TableDictSynonym } from '@novel-segment/table-synonym';
import { Segment as SegmentBase } from '../lib/Segment';
import {
	lazyMatch,
	lazyMatchNot,
	lazyMatchSynonym001,
	lazyMatchSynonym001Not,
} from '@novel-segment/assert';

/** ============================================================================= */
/** Type Definitions */
/** ============================================================================= */

/**
 * 匹配結果介面
 */
export interface IMatchResults
{
	/**
	 * 完全匹配預期結果（若無預期值則為 null）
	 */
	matchExpectedFull: boolean | null;

	/**
	 * 有序包含匹配（若無預期詞彙則為 null）
	 */
	matchExpectedContains: boolean | null;

	/**
	 * 反向匹配 - 不應包含（若無預期詞彙則為 null）
	 */
	matchExpectedContainsNot: boolean | null;

	/**
	 * 同義詞匹配 - 應包含字詞（若無預期詞彙則為 null）
	 */
	matchExpectedIndexOf: boolean | null;

	/**
	 * 同義詞反向匹配 - 不應包含字詞（若無預期詞彙則為 null）
	 */
	matchExpectedIndexOfNot: boolean | null;
}

/**
 * CLI 選項介面
 */
export interface ICliOptions
{
	/**
	 * 要分詞的文字內容
	 */
	text?: string;

	/**
	 * 要讀取文字的檔案路徑
	 */
	file?: string;

	/**
	 * 預期的分詞結果，用於完全比對
	 */
	expectedFull?: string;

	/**
	 * 要讀取預期結果的檔案路徑
	 */
	expectedFullFile?: string;

	/**
	 * 預期應該包含的詞彙陣列（有序匹配）
	 *
	 * @example
	 * // 簡單字串陣列
	 * ['會議', '回京']
	 *
	 * @example
	 * // 支援多選一的陣列
	 * ['會議', ['回京', '回去']]
	 */
	expectedContains?: (string | string[])[];

	/**
	 * 預期不應該包含的詞彙陣列（反向匹配）
	 */
	expectedContainsNot?: (string | string[])[];

	/**
	 * 預期轉換後應該包含的字詞（同義詞匹配）
	 */
	expectedIndexOf?: (string | string[])[];

	/**
	 * 預期轉換後不應該包含的字詞（同義詞反向匹配）
	 */
	expectedIndexOfNot?: (string | string[])[];

	/**
	 * 輸出格式：'json' 或 'text'
	 */
	outputFormat?: 'json' | 'text';

	/**
	 * 輸出 JSON 結果的檔案路徑
	 */
	outputFile?: string;

	/**
	 * 靜默模式 - 僅輸出結果
	 */
	quiet?: boolean;

	/**
	 * 逐行除錯模式
	 */
	debugEach?: boolean;

	/**
	 * 額外的字典項目
	 */
	dictEntries?: Parameters<TableDict['add']>[];

	/**
	 * 額外的同義詞項目
	 */
	synonymEntries?: Parameters<TableDictSynonym['add']>[];

	/**
	 * 黑名單詞彙
	 */
	blacklistWords?: string[];
}

/**
 * 測試結果介面
 */
export interface ITestResult
{
	/**
	 * 測試是否通過
	 */
	success: boolean;

	/**
	 * 分詞後文字是否變更
	 */
	changed: boolean;

	/**
	 * 各種匹配結果
	 */
	matchResults: IMatchResults;

	/**
	 * 分詞結果陣列
	 */
	result: IWordDebug[];

	/**
	 * 分詞後的文字輸出
	 */
	outputText: string;

	/**
	 * 分詞結果的文字陣列
	 */
	outputWords: string[];

	/**
	 * 狀態訊息
	 */
	message: string;

	/**
	 * 錯誤訊息（若有）
	 */
	error?: string;

	/**
	 * 差異詳情（若有差異）
	 */
	diff?: {
		/**
		 * 預期文字
		 */
		expected: string;

		/**
		 * 實際文字
		 */
		actual: string;

		/**
		 * 差異位置
		 */
		positions?: IDiffPosition[];
	};

	/**
	 * 匹配失敗詳情
	 */
	matchFailures?: {
		/**
		 * 有序包含匹配失敗的詞彙
		 */
		contains?: string[];

		/**
		 * 反向匹配失敗的詞彙（不應出現但出現了）
		 */
		containsNot?: string[];

		/**
		 * 同義詞匹配失敗的詞彙
		 */
		indexOf?: string[];

		/**
		 * 同義詞反向匹配失敗的詞彙
		 */
		indexOfNot?: string[];
	};
}

/**
 * 差異位置介面
 */
export interface IDiffPosition
{
	/**
	 * 起始位置
	 */
	start: number;

	/**
	 * 結束位置
	 */
	end: number;

	/**
	 * 預期的字元
	 */
	expected: string;

	/**
	 * 實際的字元
	 */
	actual: string;
}

/** ============================================================================= */
/** Core Functions */
/** ============================================================================= */

/**
 * 執行分詞測試
 *
 * @param options - CLI 選項
 * @returns 測試結果
 */
export async function demoSegmentTestCore(options: ICliOptions): Promise<ITestResult>
{
	/** 若有提供檔案則從檔案讀取文字 */
	let text = options.text;
	if (options.file)
	{
		try
		{
			text = readFileSync(options.file).toString();
		}
		catch (error)
		{
			return createErrorResult(`Failed to read input file: ${error.message}`, error.message);
		}
	}

	/** 若有提供檔案則從檔案讀取預期結果 */
	let expected = options.expectedFull;
	if (options.expectedFullFile)
	{
		try
		{
			expected = readFileSync(options.expectedFullFile).toString();
		}
		catch (error)
		{
			return createErrorResult(`Failed to read expected file: ${error.message}`, error.message);
		}
	}

	/** 驗證文字輸入 */
	if (!text || text.trim().length === 0)
	{
		return createErrorResult('No text provided for segmentation', 'No text provided for segmentation');
	}

	try
	{
		/** 執行分詞 */
		const coreResult = demoSegmentCacheCore(
			options.file,
			text,
			options.debugEach || false,
			{
				hookData: {
					list_dict: options.dictEntries || [],
					list_synonym: options.synonymEntries || [],
					list_blacklist: options.blacklistWords || [],
				},
			}
		);

		const { ret, output_text, changed } = coreResult;
		const outputWords = ret.map(w => w.w);

		/** 初始化匹配結果 */
		const matchResults: IMatchResults = {
			matchExpectedFull: null,
			matchExpectedContains: null,
			matchExpectedContainsNot: null,
			matchExpectedIndexOf: null,
			matchExpectedIndexOfNot: null,
		};

		const matchFailures: ITestResult['matchFailures'] = {};

		/** 完全匹配比較 */
		let diff: ITestResult['diff'] = undefined;
		if (expected !== undefined && expected !== null)
		{
			const normalizedExpected = normalizeText(expected);
			const normalizedActual = normalizeText(output_text);

			matchResults.matchExpectedFull = normalizedExpected === normalizedActual;

			if (!matchResults.matchExpectedFull)
			{
				diff = {
					expected: normalizedExpected,
					actual: normalizedActual,
					positions: findDiffPositions(normalizedExpected, normalizedActual),
				};
			}
		}

		/** 有序包含匹配 */
		if (options.expectedContains && options.expectedContains.length > 0)
		{
			const result = checkOrderedContains(outputWords, options.expectedContains);
			matchResults.matchExpectedContains = result.matched;
			if (!result.matched)
			{
				matchFailures.contains = result.failedWords;
			}
		}

		/** 反向匹配（不應包含） */
		if (options.expectedContainsNot && options.expectedContainsNot.length > 0)
		{
			const result = checkOrderedContainsNot(outputWords, options.expectedContainsNot);
			matchResults.matchExpectedContainsNot = result.matched;
			if (!result.matched)
			{
				matchFailures.containsNot = result.failedWords;
			}
		}

		/** 同義詞匹配（字串包含） */
		if (options.expectedIndexOf && options.expectedIndexOf.length > 0)
		{
			const result = checkIndexOf(output_text, options.expectedIndexOf);
			matchResults.matchExpectedIndexOf = result.matched;
			if (!result.matched)
			{
				matchFailures.indexOf = result.failedWords;
			}
		}

		/** 同義詞反向匹配（字串不應包含） */
		if (options.expectedIndexOfNot && options.expectedIndexOfNot.length > 0)
		{
			const result = checkIndexOfNot(output_text, options.expectedIndexOfNot);
			matchResults.matchExpectedIndexOfNot = result.matched;
			if (!result.matched)
			{
				matchFailures.indexOfNot = result.failedWords;
			}
		}

		/** 判定是否成功 */
		const success = calculateSuccess(matchResults, changed);

		/** 建立訊息 */
		const message = buildMessage(matchResults, changed);

		const result: ITestResult = {
			success,
			changed,
			matchResults,
			result: ret,
			outputText: output_text,
			outputWords,
			message,
			diff,
			matchFailures: Object.keys(matchFailures).length > 0 ? matchFailures : undefined,
		};

		/** 若有指定輸出檔案，寫入 JSON 結果 */
		if (options.outputFile)
		{
			try
			{
				writeFileSync(options.outputFile, JSON.stringify(result, null, 2), 'utf8');
			}
			catch (error)
			{
				result.error = `Failed to write output file: ${error.message}`;
			}
		}

		return result;
	}
	catch (error)
	{
		return createErrorResult(`Segmentation error: ${error.message}`, error.message);
	}
}

/**
 * 建立錯誤結果
 */
function createErrorResult(message: string, error: string): ITestResult
{
	return {
		success: false,
		changed: false,
		matchResults: {
			matchExpectedFull: null,
			matchExpectedContains: null,
			matchExpectedContainsNot: null,
			matchExpectedIndexOf: null,
			matchExpectedIndexOfNot: null,
		},
		result: [],
		outputText: '',
		outputWords: [],
		message,
		error,
	};
}

/**
 * 有序包含匹配檢查
 *
 * 驗證斷詞結果是否按順序包含指定的詞彙。
 */
function checkOrderedContains(
	actual: string[],
	expected: (string | string[])[]
): { matched: boolean; failedWords: string[] }
{
	try
	{
		const result = lazyMatch(actual, expected);
		return { matched: result, failedWords: [] };
	}
	catch (error)
	{
		/** 匹配失敗，計算失敗的詞彙 */
		const failedWords = findFailedWords(actual, expected);
		return { matched: false, failedWords };
	}
}

/**
 * 找出匹配失敗的詞彙
 */
function findFailedWords(
	actual: string[],
	expected: (string | string[])[]
): string[]
{
	let currentIndex = -1;
	const failedWords: string[] = [];

	for (const exp of expected)
	{
		let found = false;
		let foundIndex = -1;

		if (Array.isArray(exp))
		{
			/** 多選一：找最接近的匹配 */
			for (const word of exp)
			{
				const idx = actual.indexOf(word, currentIndex + 1);
				if (idx > currentIndex && (foundIndex === -1 || idx < foundIndex))
				{
					foundIndex = idx;
					found = true;
				}
			}
		}
		else
		{
			/** 單一字串 */
			foundIndex = actual.indexOf(exp, currentIndex + 1);
			found = foundIndex > currentIndex;
		}

		if (found)
		{
			currentIndex = foundIndex;
		}
		else
		{
			failedWords.push(Array.isArray(exp) ? exp.join('/') : exp);
		}
	}

	return failedWords;
}

/**
 * 反向匹配檢查（不應包含）
 *
 * 驗證斷詞結果不應按順序包含指定的詞彙組合。
 */
function checkOrderedContainsNot(
	actual: string[],
	expected: (string | string[])[]
): { matched: boolean; failedWords: string[] }
{
	try
	{
		const result = lazyMatchNot(actual, expected);
		return { matched: result, failedWords: [] };
	}
	catch (error)
	{
		/** 匹配失敗（找到了不應該存在的組合） */
		const failedWords = findFailedWordsNot(actual, expected);
		return { matched: false, failedWords };
	}
}

/**
 * 找出反向匹配失敗的詞彙（不應出現但出現了）
 */
function findFailedWordsNot(
	actual: string[],
	expected: (string | string[])[]
): string[]
{
	let currentIndex = -1;
	const failedWords: string[] = [];

	for (const exp of expected)
	{
		let found = false;
		let foundIndex = -1;

		if (Array.isArray(exp))
		{
			/** 多選一：找最接近的匹配 */
			for (const word of exp)
			{
				const idx = actual.indexOf(word, currentIndex + 1);
				if (idx > currentIndex && (foundIndex === -1 || idx < foundIndex))
				{
					foundIndex = idx;
					found = true;
				}
			}
		}
		else
		{
			/** 單一字串 */
			foundIndex = actual.indexOf(exp, currentIndex + 1);
			found = foundIndex > currentIndex;
		}

		if (found)
		{
			currentIndex = foundIndex;
			failedWords.push(Array.isArray(exp) ? exp.join('/') : exp);
		}
	}

	return failedWords;
}

/**
 * 同義詞匹配檢查（字串包含）
 *
 * 驗證轉換後的字串是否包含預期的詞彙。
 */
function checkIndexOf(
	actual: string,
	expected: (string | string[])[]
): { matched: boolean; failedWords: string[] }
{
	try
	{
		lazyMatchSynonym001(actual, expected);
		return { matched: true, failedWords: [] };
	}
	catch (error)
	{
		/** 匹配失敗，計算失敗的詞彙 */
		const failedWords = findFailedIndexOf(actual, expected);
		return { matched: false, failedWords };
	}
}

/**
 * 找出同義詞匹配失敗的詞彙
 */
function findFailedIndexOf(
	actual: string,
	expected: (string | string[])[]
): string[]
{
	let currentPosition = 0;
	const failedWords: string[] = [];

	for (const exp of expected)
	{
		let found = false;
		let foundPosition = -1;

		if (Array.isArray(exp))
		{
			/** 多選一 */
			for (const word of exp)
			{
				const idx = actual.indexOf(word, currentPosition);
				if (idx >= currentPosition && (foundPosition === -1 || idx < foundPosition))
				{
					foundPosition = idx;
					found = true;
				}
			}
		}
		else
		{
			/** 單一字串 */
			foundPosition = actual.indexOf(exp, currentPosition);
			found = foundPosition >= currentPosition;
		}

		if (found)
		{
			/** 更新位置，跳過已匹配的詞彙長度 */
			const matchedWord = Array.isArray(exp) 
				? exp.find(w => actual.indexOf(w, currentPosition) === foundPosition) 
				: exp;
			currentPosition = foundPosition + (matchedWord?.length || 0);
		}
		else
		{
			failedWords.push(Array.isArray(exp) ? exp.join('/') : exp);
		}
	}

	return failedWords;
}

/**
 * 同義詞反向匹配檢查（字串不應包含）
 *
 * 驗證轉換後的字串不應包含特定的詞彙。
 */
function checkIndexOfNot(
	actual: string,
	expected: (string | string[])[]
): { matched: boolean; failedWords: string[] }
{
	try
	{
		lazyMatchSynonym001Not(actual, expected);
		return { matched: true, failedWords: [] };
	}
	catch (error)
	{
		/** 匹配失敗（找到了不應該存在的詞彙） */
		const failedWords = findFailedIndexOfNot(actual, expected);
		return { matched: false, failedWords };
	}
}

/**
 * 找出同義詞反向匹配失敗的詞彙（不應出現但出現了）
 */
function findFailedIndexOfNot(
	actual: string,
	expected: (string | string[])[]
): string[]
{
	const failedWords: string[] = [];

	for (const exp of expected)
	{
		if (Array.isArray(exp))
		{
			/** 多選一：任何一個找到都算失敗 */
			for (const word of exp)
			{
				if (actual.includes(word))
				{
					failedWords.push(exp.join('/'));
					break;
				}
			}
		}
		else
		{
			/** 單一字串 */
			if (actual.includes(exp))
			{
				failedWords.push(exp);
			}
		}
	}

	return failedWords;
}

/**
 * 計算整體成功狀態
 */
function calculateSuccess(matchResults: IMatchResults, changed: boolean): boolean
{
	/** 如果有任何匹配測試失敗，則整體失敗 */
	if (matchResults.matchExpectedFull === false) return false;
	if (matchResults.matchExpectedContains === false) return false;
	if (matchResults.matchExpectedContainsNot === false) return false;
	if (matchResults.matchExpectedIndexOf === false) return false;
	if (matchResults.matchExpectedIndexOfNot === false) return false;

	/** 如果沒有任何匹配測試，則根據是否變更來判定 */
	if (matchResults.matchExpectedFull === null &&
		matchResults.matchExpectedContains === null &&
		matchResults.matchExpectedContainsNot === null &&
		matchResults.matchExpectedIndexOf === null &&
		matchResults.matchExpectedIndexOfNot === null)
	{
		return !changed;
	}

	/** 所有執行的匹配測試都通過 */
	return true;
}

/**
 * 建立狀態訊息
 */
function buildMessage(matchResults: IMatchResults, changed: boolean): string
{
	const messages: string[] = [];

	if (matchResults.matchExpectedFull !== null)
	{
		messages.push(matchResults.matchExpectedFull 
			? 'Full match: PASSED' 
			: 'Full match: FAILED');
	}

	if (matchResults.matchExpectedContains !== null)
	{
		messages.push(matchResults.matchExpectedContains 
			? 'Contains match: PASSED' 
			: 'Contains match: FAILED');
	}

	if (matchResults.matchExpectedContainsNot !== null)
	{
		messages.push(matchResults.matchExpectedContainsNot 
			? 'Contains-not match: PASSED' 
			: 'Contains-not match: FAILED');
	}

	if (matchResults.matchExpectedIndexOf !== null)
	{
		messages.push(matchResults.matchExpectedIndexOf 
			? 'Index-of match: PASSED' 
			: 'Index-of match: FAILED');
	}

	if (matchResults.matchExpectedIndexOfNot !== null)
	{
		messages.push(matchResults.matchExpectedIndexOfNot 
			? 'Index-of-not match: PASSED' 
			: 'Index-of-not match: FAILED');
	}

	if (messages.length === 0)
	{
		return changed 
			? 'Text was changed during segmentation (no validation tests provided)' 
			: 'Text was not changed during segmentation';
	}

	return messages.join('; ');
}

/**
 * 正規化文字以進行比較
 *
 * @param text - 要正規化的文字
 * @returns 正規化後的文字
 */
export function normalizeText(text: string): string
{
	if (!text) return '';

	return text
		/** 移除前後空白 */
		.replace(/^\s+|\s+$/g, '')
		/** 統一換行符號為 \n */
		.replace(/\r\n/g, '\n')
		/** 移除剩餘的 CR */
		.replace(/\r/g, '\n');
}

/**
 * 找出兩個字串之間的差異位置
 *
 * @param expected - 預期字串
 * @param actual - 實際字串
 * @returns 差異位置陣列
 */
export function findDiffPositions(expected: string, actual: string): IDiffPosition[]
{
	const positions: IDiffPosition[] = [];
	const maxLen = Math.max(expected.length, actual.length);

	let i = 0;
	while (i < maxLen)
	{
		const expChar = expected[i] || '';
		const actChar = actual[i] || '';

		if (expChar !== actChar)
		{
			/** 找出差異的範圍 */
			let start = i;
			let expDiff = '';
			let actDiff = '';

			while (i < maxLen && (expected[i] || '') !== (actual[i] || ''))
			{
				expDiff += expected[i] || '';
				actDiff += actual[i] || '';
				i++;
			}

			positions.push({
				start,
				end: i,
				expected: expDiff,
				actual: actDiff,
			});
		}
		else
		{
			i++;
		}
	}

	return positions;
}

/**
 * 建立供 AI 代理使用的測試結果
 *
 * @param text - 要分詞的文字
 * @param expectedFull - 預期結果（選填）
 * @param options - 其他選項
 * @returns 測試結果
 */
export async function testSegmentation(
	text: string,
	expectedFull?: string,
	options?: Omit<ICliOptions, 'text' | 'expectedFull'>
): Promise<ITestResult>
{
	return demoSegmentTestCore({
		...options,
		text,
		expectedFull,
	});
}

export default {
	demoSegmentTestCore,
	testSegmentation,
	normalizeText,
	findDiffPositions,
};
