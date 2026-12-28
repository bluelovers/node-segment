/**
 * 通配符識別模組
 *
 * 用於識別和處理文本中的通配符詞彙。
 * 通配符詞彙是指具有特殊模式或格式的詞，如縮寫、特殊符號組合等。
 *
 * @author 老雷<leizongmin@gmail.com>
 */
import { ISubTokenizerCreate, SubSModuleTokenizer } from '../mod';
import { IDICT, IDICT2, IWord } from '../Segment';
import { IWordDebugInfo } from '../util/index';
/**
 * 通配符分詞器
 *
 * 繼承自 SubSModuleTokenizer，實現通配符詞彙的識別和分詞。
 */
export declare class WildcardTokenizer extends SubSModuleTokenizer {
    /**
     * 模組名稱
     *
     * @override
     */
    name: string;
    /**
     * 通配符字典表
     *
     * 儲存通配符詞彙及其詞性標記。
     *
     * @override
     */
    protected _TABLE: IDICT<IWord>;
    /**
     * 二級通配符字典表
     *
     * 按長度分組的通配符詞彙查找表，用於優化匹配效率。
     */
    protected _TABLE2: IDICT2<IWord>;
    /**
     * 初始化快取
     *
     * 載入通配符字典表。
     *
     * @override
     */
    _cache(): void;
    /**
     * 對未識別的單詞進行分詞
     *
     * 使用通配符匹配方法處理未識別的詞語。
     *
     * @param {IWord[]} words - 單詞陣列
     * @returns {IWord[]} 分詞後的單詞陣列
     */
    split(words: IWord[]): IWord[];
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
    createWildcardToken(word: IWord, lasttype?: number, attr?: IWordDebugInfo): IWord;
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
    splitWildcard(text: string, cur?: number): IWord[];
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
    matchWord(text: string, cur?: number): IWord[];
}
export declare const init: ISubTokenizerCreate<WildcardTokenizer>;
export declare const type = "tokenizer";
export default WildcardTokenizer;
