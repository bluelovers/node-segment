'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
exports.type = exports.init = exports.EmailOptimizer = exports.EMAILCHAR = exports._EMAILCHAR = void 0;
const mod_1 = require("../mod");
/**
 * 郵箱地址中允許出現的字元
 *
 * 參考: http://www.cs.tut.fi/~jkorpela/rfc/822addr.html
 */
exports._EMAILCHAR = '!"#$%&\'*+-/0123456789=?@ABCDEFGHIJKLMNOPQRSTUVWXYZ^_`abcdefghijklmnopqrstuvwxyz{|}~.'.split('');
/**
 * 郵箱地址字元查找表
 *
 * 用於快速判斷某個字元是否為郵箱地址允許的字元。
 */
exports.EMAILCHAR = {};
for (let i in exports._EMAILCHAR)
    exports.EMAILCHAR[exports._EMAILCHAR[i]] = 1;
/**
 * 郵箱地址識別優化模組
 *
 * 掃描分詞結果，將分散的郵箱地址片段合併為完整的郵箱地址。
 * 主要處理流程：
 * 1. 尋找郵箱地址的起始位置（外文字元或數字）
 * 2. 尋找 @ 符號
 * 3. 尋找郵箱地址的結束位置
 * 4. 將片段合併並標記為 URL 類型
 *
 * @author 老雷<leizongmin@gmail.com>
 */
class EmailOptimizer extends mod_1.SubSModuleOptimizer {
    /**
     * 對可能是郵箱地址的單詞進行優化
     *
     * 掃描單詞陣列，識別並合併郵箱地址片段。
     * 郵箱地址格式：local-part@domain
     *
     * @param {IWord[]} words - 單詞陣列
     * @returns {IWord[]} 優化後的單詞陣列
     */
    doOptimize(words) {
        const POSTAG = this.segment.POSTAG;
        //debug(words);
        let i = 0;
        let ie = words.length - 1;
        /** 郵箱地址起始位置 */
        let addr_start = false;
        /** 是否已遇到 @ 符號 */
        let has_at = false;
        while (i < ie) {
            let word = words[i];
            /**
             * 判斷是否為 ASCII 字元（外文字元或數字）
             */
            let is_ascii = ((word.p === POSTAG.A_NX) ||
                (word.p === POSTAG.A_M && word.w.charCodeAt(0) < 128))
                ? true : false;
            /**
             * 如果是外文字元或者數字，符合電子郵件地址開頭的條件
             */
            // @ts-ignore
            if (addr_start === false && is_ascii) {
                addr_start = i;
                i++;
                continue;
            }
            else {
                /**
                 * 如果遇到@符號，符合第二個條件
                 */
                if (has_at === false && word.w === '@') {
                    has_at = true;
                    i++;
                    continue;
                }
                /**
                 * 如果已經遇到過@符號，且出現了其他字元，則截取郵箱地址
                 */
                if (has_at !== false && words[i - 1].w !== '@' && is_ascii === false && !(word.w in exports.EMAILCHAR)) {
                    let mailws = words.slice(addr_start, i);
                    //debug(toEmailAddress(mailws));
                    words.splice(addr_start, mailws.length, {
                        w: this.toEmailAddress(mailws),
                        p: POSTAG.URL
                    });
                    i = addr_start + 1;
                    ie -= mailws.length - 1;
                    addr_start = false;
                    has_at = false;
                    continue;
                }
                /** 如果已經開頭 */
                if (addr_start !== false && (is_ascii || word.w in exports.EMAILCHAR)) {
                    i++;
                    continue;
                }
            }
            /** 移到下一個詞 */
            addr_start = false;
            has_at = false;
            i++;
        }
        /** 檢查剩餘部分 */
        if (addr_start && has_at && words[ie]) {
            let word = words[ie];
            let is_ascii = ((word.p === POSTAG.A_NX) ||
                (word.p === POSTAG.A_M && word.w in exports.EMAILCHAR))
                ? true : false;
            if (is_ascii) {
                let mailws = words.slice(addr_start, words.length);
                //debug(toEmailAddress(mailws));
                words.splice(addr_start, mailws.length, {
                    w: this.toEmailAddress(mailws),
                    p: POSTAG.URL
                });
            }
        }
        return words;
    }
    /**
     * 根據一組單詞生成郵箱地址
     *
     * 將單詞陣列連接成完整的郵箱地址字串。
     *
     * @param {IWord[]} words - 單詞陣列
     * @returns {string} 郵箱地址
     */
    toEmailAddress(words) {
        let ret = words[0].w;
        for (let i = 1, word; word = words[i]; i++) {
            ret += word.w;
        }
        return ret;
    }
}
exports.EmailOptimizer = EmailOptimizer;
exports.init = EmailOptimizer.init.bind(EmailOptimizer);
exports.type = EmailOptimizer.type;
exports.default = EmailOptimizer;
//# sourceMappingURL=EmailOptimizer.js.map