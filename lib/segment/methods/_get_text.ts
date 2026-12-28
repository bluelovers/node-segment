/**
 * 文字預處理模組
 *
 * 將輸入文字轉換為標準化格式。
 */

import { crlf } from 'crlf-normalize';

/**
 * 取得標準化的文字內容
 *
 * 將 Buffer 或字串轉換為純文字字串，並統一換行符為 LF。
 *
 * @param {string | Buffer} text - 輸入文字或 Buffer
 * @returns {string} 標準化後的文字字串
 * @throws {TypeError} 當輸入既非字串也非 Buffer 時拋出錯誤
 */
export function _get_text(text: string | Buffer): string
{
	try
	{
		/** 將 Buffer 轉換為字串 */
		if (Buffer.isBuffer(text))
		{
			text = text.toString();
		}
	}
	catch (e)
	{}
	finally
	{
		/** 驗證輸入類型 */
		if (typeof text !== 'string')
		{
			throw new TypeError(`text must is string or Buffer`)
		}

		/** 統一換行符為 LF */
		text = crlf(text);
	}

	return text;
}
