/**
 * 文字預處理模組
 *
 * 將輸入文字轉換為標準化格式。
 */
/**
 * 取得標準化的文字內容
 *
 * 將 Buffer 或字串轉換為純文字字串，並統一換行符為 LF。
 *
 * @param {string | Buffer} text - 輸入文字或 Buffer
 * @returns {string} 標準化後的文字字串
 * @throws {TypeError} 當輸入既非字串也非 Buffer 時拋出錯誤
 */
export declare function _get_text(text: string | Buffer): string;
