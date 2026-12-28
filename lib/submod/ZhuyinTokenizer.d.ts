import { ISubTokenizerCreate, SubSModuleTokenizer } from '../mod';
import { IDICT, IDICT2, IWord } from '../Segment';
/**
 * 注音符號分詞器
 * Zhuyin (Bopomofo) Tokenizer
 *
 * 用於識別和處理文本中的注音符號（ㄅㄆㄇㄈ）。
 * 注音符號是台灣使用的中文注音系統，又稱為 Bopomofo。
 *
 * Unicode 範圍：
 * - U+3105-U+312E: 注音符號（基本區）
 * - U+31A0-U+31BA: 注音擴展符號
 */
export declare class ZhuyinTokenizer extends SubSModuleTokenizer {
    /**
     * 模組名稱
     *
     * @override
     */
    name: string;
    /**
     * 字典表
     *
     * @override
     */
    protected _TABLE: IDICT<IWord>;
    /**
     * 二級字典表
     *
     * 按長度分組的詞彙查找表。
     */
    protected _TABLE2: IDICT2<IWord>;
    /**
     * 初始化快取
     *
     * @override
     * @param {...any[]} argv - 參數
     */
    protected _cache(...argv: any[]): void;
    /**
     * 對單詞進行分詞
     *
     * 使用注音符號切分方法處理詞語。
     *
     * @param {IWord[]} words - 單詞陣列
     * @returns {IWord[]} 分詞後的單詞陣列
     */
    split(words: IWord[]): IWord[];
    /**
     * 注音符號切分
     *
     * 識別並切分文本中的注音符號。
     * 匹配範圍：
     * - U+3105-U+312E: 基本注音符號（ㄅ-ㄦ）
     * - U+31A0-U+31BA: 擴展注音符號（ㆠ-ㆺ）
     *
     * @param {string} text - 要切分的文本
     * @param {number} [cur] - 開始位置
     * @returns {IWord[] | null} 切分後的詞語陣列，若無匹配則返回 null
     */
    splitZhuyin(text: string, cur?: number): IWord[];
}
export declare const init: ISubTokenizerCreate<ZhuyinTokenizer>;
export declare const type = "tokenizer";
export default ZhuyinTokenizer;
