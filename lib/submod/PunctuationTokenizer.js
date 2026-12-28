'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
exports.type = exports.init = exports.PunctuationTokenizer = void 0;
/**
 * 标点符号识别模块
 *
 * @author 老雷<leizongmin@gmail.com>
 */
const mod_1 = require("../mod");
const STOPWORD_1 = require("../mod/data/STOPWORD");
/**
 * 標點符號分詞器
 *
 * 專門用於識別和處理文本中的標點符號，將其從普通文字中分離出來。
 * 支援多種標點符號的匹配，並將其標記為特殊詞性（D_W）。
 */
class PunctuationTokenizer extends mod_1.SubSModuleTokenizer {
    constructor() {
        super(...arguments);
        /**
         * 分詞器名稱
         *
         * 標識此分詞器模組的名稱，用於調試和日誌記錄。
         */
        this.name = 'PunctuationTokenizer';
        /**
         * 停用詞數組
         *
         * 包含基本停用詞的數組，用於快速匹配常見標點符號。
         */
        this._STOPWORD = STOPWORD_1._STOPWORD;
        /**
         * 停用詞映射表
         *
         * 一維映射表，將停用詞映射到其出現頻率或權重。
         */
        this.STOPWORD = STOPWORD_1.STOPWORD;
        /**
         * 二維停用詞映射表
         *
         * 根據長度分類的停用詞映射表，優化標點符號匹配效能。
         */
        this.STOPWORD2 = STOPWORD_1.STOPWORD2;
    }
    /**
     * 對未識別的單詞進行分詞
     *
     * 對於尚未被識別的單詞（word.p <= 0），嘗試識別其中的標點符號並進行分離。
     * 將標點符號標記為 D_W 詞性，保留普通文字部分。
     *
     * @param {IWord[]} words - 待分詞的單詞陣列
     * @returns {IWord[]} 分詞後的單詞陣列
     */
    split(words) {
        const POSTAG = this._POSTAG;
        const self = this;
        let ret = [];
        /** 迭代處理每個單詞 */
        for (let i = 0, word; word = words[i]; i++) {
            /** 如果單詞已被識別（p > 0），直接加入結果 */
            if (word.p > 0) {
                ret.push(word);
                continue;
            }
            /** 僅對未識別的詞進行標點符號匹配 */
            let stopinfo = self.matchStopword(word.w);
            if (stopinfo.length < 1) {
                ret.push(word);
                continue;
            }
            /** 分離出標點符號並處理文字片段 */
            let lastc = 0;
            for (let ui = 0, sw; sw = stopinfo[ui]; ui++) {
                /** 如果兩個標點符號之間有文字片段，則加入結果 */
                if (sw.c > lastc) {
                    ret.push({
                        w: word.w.substr(lastc, sw.c - lastc)
                    });
                }
                /** 將標點符號標記為 D_W 詞性並加入結果 */
                ret.push(self.debugToken({
                    w: sw.w,
                    p: POSTAG.D_W
                }, {
                    [self.name]: true,
                }, true));
                lastc = sw.c + sw.w.length;
            }
            /** 處理最後一個標點符號後的文字片段 */
            let lastsw = stopinfo[stopinfo.length - 1];
            if (lastsw.c + lastsw.w.length < word.w.length) {
                ret.push({
                    w: word.w.substr(lastsw.c + lastsw.w.length)
                });
            }
        }
        return ret;
    }
    /**
     * 匹配包含的標點符號，返回相關資訊
     *
     * 從指定位置開始掃描文本，識別並返回所有標點符號及其位置。
     * 使用長度優先策略，先嘗試匹配較長的標點符號，再嘗試較短的。
     *
     * @param {string} text - 要掃描的文本
     * @param {number} [cur] - 開始掃描的位置，預設為 0
     * @returns {IWord[]} 標點符號陣列，格式為 {w: '標點符號', c: 開始位置}
     */
    matchStopword(text, cur) {
        const STOPWORD2 = this.STOPWORD2;
        /** 初始化起始位置，若未指定則從 0 開始 */
        if (isNaN(cur))
            cur = 0;
        let ret = [];
        let isMatch = false;
        /** 逐字掃描文本直到結尾 */
        while (cur < text.length) {
            let w;
            /** 根據長度嘗試匹配標點符號 */
            for (let i in STOPWORD2) {
                /** 取得當前長度的子字串進行匹配 */
                w = text.substr(cur, i);
                if (w in STOPWORD2[i]) {
                    /** 找到匹配的標點符號，記錄其內容和位置 */
                    ret.push({ w: w, c: cur });
                    isMatch = true;
                    break;
                }
            }
            /** 根據是否找到匹配來移動指針 */
            cur += isMatch === false ? 1 : w.length;
            isMatch = false;
        }
        return ret;
    }
}
exports.PunctuationTokenizer = PunctuationTokenizer;
// debug(STOPWORD2);
/**
 * 初始化函式
 *
 * 綁定 PunctuationTokenizer 的初始化方法，用於建立新的實例。
 */
exports.init = PunctuationTokenizer.init.bind(PunctuationTokenizer);
/**
 * 模組類型
 *
 * 標識此模組的類型為分詞器 (tokenizer)。
 */
exports.type = PunctuationTokenizer.type;
/**
 * 預設導出
 *
 * 導出 PunctuationTokenizer 類別，作為此模組的主要實現。
 */
exports.default = PunctuationTokenizer;
//# sourceMappingURL=PunctuationTokenizer.js.map