import { ISubTokenizerCreate, SubSModuleTokenizer } from '../mod';
import { IDICT, IDICT2, IWord } from '../Segment';
/**
 * 中文字部分詞器
 *
 * 此模組目前無任何用處與效果。
 *
 * @todo 部首處理
 */
export declare class ZhRadicalTokenizer extends SubSModuleTokenizer {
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
     * 使用中文部首切分方法處理詞語。
     *
     * @param {IWord[]} words - 單詞陣列
     * @returns {IWord[]} 分詞後的單詞陣列
     */
    split(words: IWord[]): IWord[];
    /**
     * 中文部首切分
     *
     * 識別並切分文本中的中文部首字元。
     * 目標字元：U+4136（㐶）、U+4137（㐷）
     *
     * @param {string} text - 要切分的文本
     * @param {number} [cur] - 開始位置
     * @returns {IWord[] | null} 切分後的詞語陣列，若無匹配則返回 null
     */
    splitZhRadical(text: string, cur?: number): IWord[];
}
export declare const init: ISubTokenizerCreate<ZhRadicalTokenizer>;
export declare const type = "tokenizer";
export default ZhRadicalTokenizer;
