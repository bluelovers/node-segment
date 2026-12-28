"use strict";
/**
 * 分詞結果處理模組
 *
 * 提供分詞結果的後處理功能，包括過濾標點、停用詞、空白等。
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports._doSegmentStripPOSTAG = _doSegmentStripPOSTAG;
exports._doSegmentStripStopword = _doSegmentStripStopword;
exports._doSegmentStripSpace = _doSegmentStripSpace;
exports._doSegmentSimple = _doSegmentSimple;
/**
 * 移除指定詞性的詞語
 *
 * 從分詞結果中過濾掉具有指定詞性標記的詞語。
 *
 * @param {IWordDebug[]} ret - 分詞結果陣列
 * @param {POSTAG} postag - 要移除的詞性標記
 * @returns {IWordDebug[]} 過濾後的結果
 */
function _doSegmentStripPOSTAG(ret, postag) {
    return ret.filter(function (item) {
        return item.p !== postag;
    });
}
/**
 * 移除停用詞
 *
 * 從分詞結果中過濾掉停用詞。
 *
 * @param {IWordDebug[]} ret - 分詞結果陣列
 * @param {Object} STOPWORD - 停用詞字典
 * @returns {IWordDebug[]} 過濾後的結果
 */
function _doSegmentStripStopword(ret, STOPWORD) {
    return ret.filter(function (item) {
        return !(item.w in STOPWORD);
    });
}
/**
 * 移除空白字元
 *
 * 從分詞結果中過濾掉純空白的詞語。
 *
 * @param {IWordDebug[]} ret - 分詞結果陣列
 * @returns {IWordDebug[]} 過濾後的結果
 */
function _doSegmentStripSpace(ret) {
    return ret.filter(function (item) {
        return !/^\s+$/g.test(item.w);
    });
}
/**
 * 簡化輸出格式
 *
 * 將分詞結果轉換為僅包含詞語內容的字串陣列。
 *
 * @param {IWordDebug[]} ret - 分詞結果陣列
 * @returns {string[]} 僅包含詞語的字串陣列
 */
function _doSegmentSimple(ret) {
    return ret.map(function (item) {
        return item.w;
    });
}
//# sourceMappingURL=doSegment.js.map