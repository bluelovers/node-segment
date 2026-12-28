"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.type = exports.init = exports.AdjectiveOptimizer = void 0;
const mod_1 = require("../mod");
const COLORS_1 = require("../mod/COLORS");
/**
 * 形容詞優化模組 (Adjective Optimizer)
 *
 * 把一些錯認為名詞的詞標註為形容詞，或者對名詞作定語的情況。
 * 主要處理顏色詞的形容詞轉換，例如：
 * - 「紅色的」中的「紅」應為形容詞
 * - 「黑色眼睛」中的「黑色」應為形容詞
 * - 「純金」中的「純」應為形容詞
 */
class AdjectiveOptimizer extends mod_1.SubSModuleOptimizer {
    constructor() {
        super(...arguments);
        this.name = 'AdjectiveOptimizer';
    }
    /**
     * 掃描詞語陣列，根據上下文將部分名詞轉換為形容詞。
     * 主要處理規則：
     * - 顏色詞 + 助詞「的」→ 顏色詞標記為形容詞
     * - 顏色詞 + 名詞性詞語 → 顏色詞標記為形容詞
     * - 「純」+ 髮色詞 → 「純」標記為形容詞
     *
     * @override
     * @param {IWordDebug[]} words - 詞語陣列
     * @returns {IWordDebug[]} 優化後的詞語陣列
     */
    doOptimize(words) {
        const POSTAG = this._POSTAG;
        let index = 0;
        while (index < words.length) {
            const word = words[index];
            const nextword = words[index + 1];
            if (nextword) {
                /**
                 * 對於<顏色>+<的>，直接判斷顏色是形容詞（字典裡顏色都是名詞）
                 */
                if (nextword.p & POSTAG.D_U && COLORS_1.COLOR_ALL[word.w]) {
                    /** 保存原始詞性 */
                    word.op = word.op || word.p;
                    /** 添加形容詞標記 */
                    word.p |= POSTAG.D_A;
                    this.debugToken(word, {
                        [this.name]: true,
                    });
                }
                /**
                 * 連續兩個名詞時，前一個為顏色詞者同樣標記為形容詞
                 */
                if (word.p & POSTAG.D_N && this.isNominal(nextword.p) && COLORS_1.COLOR_ALL[word.w]) {
                    /** 保存原始詞性 */
                    word.op = word.op || word.p;
                    /** 添加形容詞標記 */
                    word.p |= POSTAG.D_A;
                    /** 保留名詞標記 */
                    word.p |= POSTAG.D_N;
                    this.debugToken(word, {
                        [this.name]: true,
                    });
                }
                /**
                 * 處理「純」+ 髮色詞的情況，如「純金」、「純黑」
                 */
                if ((word.w === '純' || word.w === '纯') && COLORS_1.COLOR_HAIR[nextword.w]) {
                    /** 保存原始詞性 */
                    word.op = word.op || word.p;
                    /** 添加形容詞標記 */
                    word.p |= POSTAG.D_A;
                    this.debugToken(word, {
                        [this.name]: true,
                    });
                }
            }
            /** 移到下一個單詞 */
            index += 1;
        }
        return words;
    }
    /**
     * 檢查給定的詞性是否屬於名詞性詞語類別。
     * 包括：普通名詞、時間詞、外文字、其他專名、人名、地名、URL 等。
     *
     * @param {number | number[]} pos - 詞性標記
     * @returns {boolean} 是否為名詞性詞語
     */
    isNominal(pos) {
        /*
        if (Array.isArray(pos))
        {
            return this.isNominal(pos[0]);
        }
        */
        const POSTAG = this._POSTAG;
        return (
        /** 普通名詞 */
        pos === POSTAG.D_N ||
            /** 時間詞 */
            pos === POSTAG.A_NT ||
            /** 外文字、西文字母 */
            pos === POSTAG.A_NX ||
            /** 其他專名 */
            pos === POSTAG.A_NZ ||
            /** 人名 */
            pos === POSTAG.A_NR ||
            /** 地名 */
            pos === POSTAG.A_NS ||
            /** URL 網址 */
            pos === POSTAG.URL);
    }
}
exports.AdjectiveOptimizer = AdjectiveOptimizer;
exports.init = AdjectiveOptimizer.init.bind(AdjectiveOptimizer);
exports.type = AdjectiveOptimizer.type;
exports.default = AdjectiveOptimizer;
//# sourceMappingURL=AdjectiveOptimizer.js.map