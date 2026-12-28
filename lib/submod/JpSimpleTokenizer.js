"use strict";
/**
 * 日文簡易分詞器模組
 *
 * Created by user on 2018/4/19/019.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.type = exports.init = exports.JpSimpleTokenizer = exports.EnumJpSimpleTokenizerType = void 0;
const mod_1 = require("../mod");
/**
 * 日文簡易分詞器類型枚舉
 *
 * 定義日文字元的分類類型，用於識別平假名和片假名。
 */
var EnumJpSimpleTokenizerType;
(function (EnumJpSimpleTokenizerType) {
    /**
     * 平假名
     *
     * 日文平假名字元，Unicode 範圍：ぁ-ん
     * 用於表示日語本土詞彙和語法標記。
     *
     * https://en.wikipedia.org/wiki/Hiragana
     */
    EnumJpSimpleTokenizerType[EnumJpSimpleTokenizerType["HIRAGANA"] = 1] = "HIRAGANA";
    /**
     * 片假名
     *
     * 日文片假名字元，Unicode 範圍：ァ-ヴーｱ-ﾝﾞｰ
     * 用於表示外來語、擬聲詞和強調。
     *
     * https://en.wikipedia.org/wiki/Katakana
     */
    EnumJpSimpleTokenizerType[EnumJpSimpleTokenizerType["KATAKANA"] = 2] = "KATAKANA";
})(EnumJpSimpleTokenizerType || (exports.EnumJpSimpleTokenizerType = EnumJpSimpleTokenizerType = {}));
/**
 * 日文簡易分詞器
 *
 * 專門用於識別和分割日文文本中的平假名和片假名。
 * 能夠將混合的日文文本按照假名類型進行分割。
 */
class JpSimpleTokenizer extends mod_1.SubSModuleTokenizer {
    constructor() {
        super(...arguments);
        /**
         * 分詞器實例名稱
         *
         * 標識此分詞器模組的名稱，用於調試和日誌記錄。
         */
        this.name = 'JpSimpleTokenizer';
    }
    /**
     * 對未設定的單詞進行分詞
     *
     * 對於尚未設定詞性的單詞，使用日文分割方法進行處理。
     *
     * @param {IWord[]} words - 待分詞的單詞陣列
     * @param {...any[]} argv - 額外參數
     * @returns {IWord[]} 分詞後的單詞陣列
     */
    split(words, ...argv) {
        return this._splitUnset(words, this._splitText);
    }
    /**
     * 建立日文簡易詞元
     *
     * 建立帶有日文類型標記的詞元物件。
     *
     * @protected
     * @template T - 詞元除錯類型
     * @param {T} data - 詞元資料
     * @param {EnumJpSimpleTokenizerType} type - 日文類型
     * @returns {IWord} 建立的詞元物件
     */
    createJpSimpleToken(data, type) {
        return super.debugToken(data, {
            [this.name]: type,
        }, true);
    }
    /**
     * 分割日文文本
     *
     * 根據平假名和片假名的分佈情況，將文本分割為對應的片段。
     * 如果文本只包含單一類型的假名，則直接返回整個文本作為一個詞元。
     * 如果文本包含混合假名，則按照假名類型進行分割。
     *
     * @protected
     * @param {string} text - 要分割的日文文本
     * @returns {IWord[] | null} 分割後的詞元陣列，若無法識別則返回 null
     */
    _splitText(text) {
        //const POSTAG = this.segment.POSTAG;
        let self = this;
        /** 檢測是否包含平假名 */
        let b1 = /[ぁ-ん]/.test(text);
        /** 檢測是否包含片假名 */
        let b2 = /[ァ-ヴーｱ-ﾝﾞｰ]/.test(text);
        /** 如果只包含單一類型的假名 */
        if (b1 === false || b2 === false) {
            /** 檢查是否完全由單一假名類型組成 */
            if (b1 === true && /^[ぁ-ん]+$/.test(text) || b2 === true && /^[ァ-ヴーｱ-ﾝﾞｰ]+$/.test(text)) {
                return [self.createJpSimpleToken({
                        w: text,
                    }, b1 ? 1 /* EnumJpSimpleTokenizerType.HIRAGANA */ : 2 /* EnumJpSimpleTokenizerType.KATAKANA */)];
            }
            /** 無法識別為日文假名 */
            return null;
        }
        /** 處理混合假名文本 */
        let ret = [];
        text
            /** 使用正則表達式分割混合假名 */
            .split(/((?:[^ァ-ヴーｱ-ﾝﾞｰ]+)?[ぁ-ん]+(?=[ァ-ヴーｱ-ﾝﾞｰ])|(?:[^ぁ-ん]+)?[ァ-ヴーｱ-ﾝﾞｰ]+(?=[ぁ-ん]))/)
            .forEach(function (w, i) {
            if (w !== '') {
                /** 根據內容判斷假名類型並建立詞元 */
                ret.push(self.createJpSimpleToken({
                    w,
                }, /[ぁ-ん]/.test(w) ? 1 /* EnumJpSimpleTokenizerType.HIRAGANA */
                    : 2 /* EnumJpSimpleTokenizerType.KATAKANA */));
            }
        });
        return ret;
    }
}
exports.JpSimpleTokenizer = JpSimpleTokenizer;
/**
 * 分詞器靜態名稱
 *
 * 用於類別層級的名稱標識。
 */
JpSimpleTokenizer.NAME = 'JpSimpleTokenizer';
/**
 * 初始化函式
 *
 * 綁定 JpSimpleTokenizer 的初始化方法，用於建立新的實例。
 */
exports.init = JpSimpleTokenizer.init.bind(JpSimpleTokenizer);
/**
 * 模組類型
 *
 * 標識此模組的類型為分詞器 (tokenizer)。
 */
exports.type = JpSimpleTokenizer.type;
/**
 * 預設導出
 *
 * 導出 JpSimpleTokenizer 類別，作為此模組的主要實現。
 */
exports.default = JpSimpleTokenizer;
//# sourceMappingURL=JpSimpleTokenizer.js.map