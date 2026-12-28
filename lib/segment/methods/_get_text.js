"use strict";
/**
 * 文字預處理模組
 *
 * 將輸入文字轉換為標準化格式。
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports._get_text = _get_text;
const crlf_normalize_1 = require("crlf-normalize");
/**
 * 取得標準化的文字內容
 *
 * 將 Buffer 或字串轉換為純文字字串，並統一換行符為 LF。
 *
 * @param {string | Buffer} text - 輸入文字或 Buffer
 * @returns {string} 標準化後的文字字串
 * @throws {TypeError} 當輸入既非字串也非 Buffer 時拋出錯誤
 */
function _get_text(text) {
    try {
        /** 將 Buffer 轉換為字串 */
        if (Buffer.isBuffer(text)) {
            text = text.toString();
        }
    }
    catch (e) { }
    finally {
        /** 驗證輸入類型 */
        if (typeof text !== 'string') {
            throw new TypeError(`text must is string or Buffer`);
        }
        /** 統一換行符為 LF */
        text = (0, crlf_normalize_1.crlf)(text);
    }
    return text;
}
//# sourceMappingURL=_get_text.js.map