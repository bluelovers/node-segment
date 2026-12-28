"use strict";
/**
 * 詞語索引搜尋模組
 *
 * 在分詞結果中搜尋指定詞語或詞性的位置。
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.indexOf = indexOf;
/**
 * 在單詞陣列中查找某個單詞或詞性所在的位置
 *
 * 搜尋分詞結果中指定單詞或詞性的位置。
 * 若傳入字串，則搜尋詞語內容；若傳入數字，則搜尋詞性標記。
 *
 * @param {IWord[]} words - 單詞陣列
 * @param {string | number} s - 要查找的單詞或詞性
 * @param {number} [cur] - 開始位置
 * @param {...any} argv - 其他參數
 * @returns {number} 找到的索引位置，找不到則返回 -1
 *
 * @example
 * ```typescript
 * const words = [{ w: '我', p: 0 }, { w: '愛', p: 0 }, { w: '你', p: 0 }];
 *
 * // 搜尋詞語 / Search for word
 * indexOf(words, '愛'); // 返回 1 / Returns 1
 *
 * // 搜尋詞性 / Search for part of speech
 * indexOf(words, 0x400000); // 返回 -1（若無此詞性）/ Returns -1 (if no such POS)
 * ```
 */
function indexOf(words, s, cur, ...argv) {
    /** 處理無效的開始位置 */
    cur = isNaN(cur) ? 0 : cur;
    /**
     * 判斷搜尋欄位：字串搜尋 'w'，數字搜尋 'p'
     */
    let f = typeof s === 'string' ? 'w' : 'p';
    /** 線性搜尋 */
    while (cur < words.length) {
        if (words[cur][f] === s)
            return cur;
        cur++;
    }
    return -1;
}
//# sourceMappingURL=indexOf.js.map