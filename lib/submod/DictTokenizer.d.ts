import { ISubTokenizerCreate, SubSModuleTokenizer } from '../mod';
import { IDICT, IDICT2, IWord } from '../Segment';
/**
 * 預設最大區塊數量
 *
 * 防止因無分段導致分析過久甚至超過處理負荷的預設上限值。
 */
export declare const DEFAULT_MAX_CHUNK_COUNT = 40;
/**
 * 預設最大區塊數量最小值
 *
 * 用於限制 MAX_CHUNK_COUNT 遞減時的最小值。
 */
export declare const DEFAULT_MAX_CHUNK_COUNT_MIN = 30;
/**
 * 字典識別分詞器 (Dictionary Tokenizer)
 *
 * 使用字典匹配方式進行分詞的核心模組。
 * 採用類似 MMSG 的分詞演算法，找出所有分詞可能並進行評估排序。
 *
 * @author 老雷<leizongmin@gmail.com>
 */
export declare class DictTokenizer extends SubSModuleTokenizer {
    /**
     * 最大區塊數量
     *
     * 防止因無分段導致分析過久甚至超過處理負荷。
     * 越高越精準但是處理時間會加倍成長甚至超過記憶體能處理的程度。
     * 數字越小越快。
     *
     * FATAL ERROR: CALL_AND_RETRY_LAST Allocation failed - JavaScript heap out of memory
     *
     * @type {number}
     */
    MAX_CHUNK_COUNT: number;
    /**
     * 最大區塊數量最小值
     *
     * 追加新模式使 MAX_CHUNK_COUNT 遞減來防止無分段長段落的總處理次數過高。
     * 由 DEFAULT_MAX_CHUNK_COUNT_MIN 來限制最小值。
     */
    DEFAULT_MAX_CHUNK_COUNT_MIN: number;
    /**
     * 字典表
     *
     * 儲存單詞及其詞性、頻率等資訊的字典。
     *
     * @protected
     */
    protected _TABLE: IDICT<IWord>;
    /**
     * 二維字典表
     *
     * 根據詞長分類的字典表，用於優化匹配效能。
     *
     * @protected
     */
    protected _TABLE2: IDICT2<IWord>;
    /**
     * 快取初始化
     *
     * 從 Segment 實例取得字典表與詞性標籤的快取引用。
     * 同時根據選項設定最大與最小區塊數量限制。
     *
     * @override
     * @protected
     */
    _cache(): void;
    /**
     * 對未識別的單詞進行分詞
     *
     * 遍歷單詞陣列，對未識別的單詞（詞性 p = 0）進行字典匹配。
     * 將匹配結果與已識別的單詞合併返回。
     *
     * @param {IWord[]} words - 單詞陣列
     * @returns {IWord[]} 分詞後的單詞陣列
     */
    split(words: IWord[]): IWord[];
    /** ================================================================= */
    /**
     * 匹配單詞，返回相關資訊
     *
     * 從指定位置開始掃描文本，在二維字典表中查找所有可能的單詞匹配。
     * 返回匹配到的單詞資訊陣列，包含單詞內容、位置和頻率。
     *
     * @protected
     * @param {string} text - 待匹配的文本
     * @param {number} cur - 開始位置
     * @param {IWord} preword - 上一個單詞
     * @returns {IWord[]} 匹配結果陣列，格式為 {w: '單詞', c: 開始位置}
     */
    protected matchWord(text: string, cur: number, preword: IWord): IWord[];
    /**
     * 選擇最有可能匹配的單詞
     *
     * 使用類似 MMSG 的分詞演算法評估所有可能的分詞組合。
     * 根據以下幾項指標綜合評估排名：
     * - x：詞數量最少
     * - a：詞平均頻率最大
     * - b：每個詞長度標準差最小
     * - c：未識別詞最少
     * - d：符合語法結構程度（如數詞後跟量詞加分）
     *
     * @protected
     * @param {IWord[]} words - 單詞資訊陣列
     * @param {IWord} preword - 上一個單詞
     * @param {string} text - 本節要分詞的文本
     * @returns {IWord[]} 最佳匹配結果
     */
    protected filterWord(words: IWord[], preword: IWord, text: string): IWord[];
    /**
     * 評價排名
     *
     * 根據評估指標計算各分詞組合的綜合得分並排名。
     * 選取得分最高的分詞組合作為最佳結果。
     *
     * @param {Array<IAssessRow>} assess - 評估資料陣列
     * @returns {number} 最佳分詞組合的索引
     */
    getTops(assess: Array<IAssessRow>): number;
    /**
     * 將單詞按照位置排列
     *
     * 將匹配到的單詞依據其起始位置分組。
     * 對於沒有匹配單詞的位置，填補單字詞元以確保所有位置都有對應的詞。
     *
     * @param {IWord[]} words - 單詞陣列
     * @param {string} text - 原始文本
     * @returns {{[index: number]: IWord[]}} 按位置分組的單詞表
     */
    getPosInfo(words: IWord[], text: string): {
        [index: number]: IWord[];
    };
    /**
     * 取所有分支
     *
     * 遞迴生成所有可能的分詞組合（分支）。
     * 使用 MAX_CHUNK_COUNT 限制遞迴深度以防止效能問題。
     * 特殊處理連字（如「啊啊啊...」）以避免組合爆炸。
     *
     * @param {{[index: number]: IWord[]}} wordpos - 按位置分組的單詞表
     * @param {number} pos - 當前位置
     * @param {string} text - 本節要分詞的文本
     * @param {number} total_count - 累計處理次數
     * @param {number} MAX_CHUNK_COUNT - 最大區塊數量限制
     * @returns {IWord[][]} 所有可能的分詞組合
     */
    getChunks(wordpos: {
        [index: number]: IWord[];
    }, pos: number, text?: string, total_count?: number, MAX_CHUNK_COUNT?: number): IWord[][];
}
export declare namespace DictTokenizer {
    /**
     * 評估行資料結構
     *
     * 使用類似 MMSG 的分詞演算法，找出所有分詞可能，主要根據以下幾項來評價：
     *
     * - x：詞數量最少
     * - a：詞平均頻率最大
     * - b：每個詞長度標準差最小
     * - c：未識別詞最少
     * - d：符合語法結構程度
     *
     * 取以上幾項綜合排名最好的
     */
    type IAssessRow = {
        /**
         * 詞數量
         *
         * 詞數量，越小越好
         */
        x: number;
        /**
         * 詞總頻率
         *
         * 詞總頻率，越大越好
         */
        a: number;
        /**
         * 詞標準差
         *
         * 詞標準差，越小越好。每個詞長度標準差最小。
         */
        b: number;
        /**
         * 未識別詞數量
         *
         * 未識別詞，越小越好
         */
        c: number;
        /**
         * 語法結構分數
         *
         * 符合語法結構程度，越大越好。
         * 如兩個連續的動詞減分，數詞後面跟量詞加分。
         */
        d: number;
        /**
         * 結算評分（自動計算）
         *
         * 由 getTops() 方法自動計算的綜合評分
         */
        score?: number;
        /**
         * 索引位置
         *
         * 在評估陣列中的索引位置
         */
        readonly index?: number;
    };
}
export import IAssessRow = DictTokenizer.IAssessRow;
export declare const init: ISubTokenizerCreate<DictTokenizer>;
export declare const type = "tokenizer";
export default DictTokenizer;
