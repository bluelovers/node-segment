'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
exports.type = exports.init = exports.WildcardTokenizer = void 0;
/**
 * 通配符識別模組
 *
 * 用於識別和處理文本中的通配符詞彙。
 * 通配符詞彙是指具有特殊模式或格式的詞，如縮寫、特殊符號組合等。
 *
 * @author 老雷<leizongmin@gmail.com>
 */
const mod_1 = require("../mod");
/**
 * 通配符分詞器
 *
 * 繼承自 SubSModuleTokenizer，實現通配符詞彙的識別和分詞。
 */
class WildcardTokenizer extends mod_1.SubSModuleTokenizer {
    constructor() {
        super(...arguments);
        /**
         * 模組名稱
         *
         * @override
         */
        this.name = 'WildcardTokenizer';
    }
    /**
     * 初始化快取
     *
     * 載入通配符字典表。
     *
     * @override
     */
    _cache() {
        super._cache();
        /** 載入通配符字典 */
        this._TABLE = this.segment.getDict('WILDCARD');
        /** 載入二級通配符字典 */
        this._TABLE2 = this.segment.getDict('WILDCARD2');
    }
    /**
     * 對未識別的單詞進行分詞
     *
     * 使用通配符匹配方法處理未識別的詞語。
     *
     * @param {IWord[]} words - 單詞陣列
     * @returns {IWord[]} 分詞後的單詞陣列
     */
    split(words) {
        //return this._splitUnknow(words, this.splitForeign);
        return this._splitUnknow(words, this.splitWildcard);
    }
    /**
     * 建立通配符詞語標記
     *
     * 為匹配到的通配符詞彙建立詞語物件。
     *
     * @param {IWord} word - 詞語資訊
     * @param {number} [lasttype] - 上一個詞的類型
     * @param {IWordDebugInfo} [attr] - 除錯資訊
     * @returns {IWord} 詞語標記物件
     */
    createWildcardToken(word, lasttype, attr) {
        let nw = this.createToken(word, true, attr);
        return nw;
    }
    /**
     * 通配符切分
     *
     * 將文本切分為通配符詞彙和其他部分。
     * 匹配到的通配符詞彙會被標記詞性，其他部分保持未識別狀態。
     *
     * @param {string} text - 要切分的文本
     * @param {number} [cur] - 開始位置
     * @returns {IWord[] | undefined} 切分後的詞語陣列，若無匹配則返回 undefined
     */
    splitWildcard(text, cur) {
        var _a;
        //const POSTAG = this._POSTAG;
        const TABLE = this._TABLE;
        let ret = [];
        let self = this;
        /** 分離出已識別的單詞 */
        let wordinfo = self.matchWord(text);
        if (wordinfo.length) {
            let lastc = 0;
            for (let ui = 0, bw; bw = wordinfo[ui]; ui++) {
                /** 添加匹配詞之前的未識別文字 */
                if (bw.c > lastc) {
                    ret.push({
                        w: text.substr(lastc, bw.c - lastc),
                    });
                }
                /** 建立通配符詞語標記 */
                let nw = self.createWildcardToken({
                    w: bw.w,
                    /** 從字典取得詞性標記（不區分大小寫） */
                    p: (_a = TABLE[bw.w.toLowerCase()]) === null || _a === void 0 ? void 0 : _a.p,
                });
                ret.push(nw);
                lastc = bw.c + bw.w.length;
            }
            /** 添加最後一個匹配詞之後的剩餘文字 */
            let lastword = wordinfo[wordinfo.length - 1];
            if (lastword.c + lastword.w.length < text.length) {
                ret.push({
                    w: text.substr(lastword.c + lastword.w.length),
                });
            }
        }
        return ret.length ? ret : undefined;
    }
    /**
     * 匹配單詞，返回相關資訊
     *
     * 掃描文本中的通配符詞彙，返回所有匹配的詞及其位置資訊。
     * 使用二級字典優化匹配效率，按長度分組查找。
     *
     * @param {string} text - 文本
     * @param {number} [cur] - 開始位置
     * @returns {IWord[]} 返回格式 {w: '單詞', c: 開始位置}
     */
    matchWord(text, cur) {
        //const POSTAG = this._POSTAG;
        const TABLE = this._TABLE2;
        /** 處理起始位置參數 */
        if (isNaN(cur))
            cur = 0;
        let ret = [];
        //let self = this;
        let s = false;
        /**
         * 匹配可能出現的單詞，取長度最大的那個
         * 轉換為小寫進行不區分大小寫的匹配
         */
        let lowertext = text.toLowerCase();
        while (cur < text.length) {
            let stopword = null;
            /** 遍歷不同長度的字典 */
            for (let i in TABLE) {
                /** 檢查當前位置是否有匹配 */
                if (lowertext.substr(cur, i) in TABLE[i]) {
                    stopword = {
                        /** 保留原始大小寫 */
                        w: text.substr(cur, i),
                        c: cur,
                    };
                }
            }
            if (stopword !== null) {
                ret.push(stopword);
                cur += stopword.w.length;
            }
            else {
                cur++;
            }
        }
        return ret;
    }
}
exports.WildcardTokenizer = WildcardTokenizer;
exports.init = WildcardTokenizer.init.bind(WildcardTokenizer);
exports.type = WildcardTokenizer.type;
exports.default = WildcardTokenizer;
//# sourceMappingURL=WildcardTokenizer.js.map