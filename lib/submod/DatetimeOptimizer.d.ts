/**
 * 日期時間優化模組 (Datetime Optimizer)
 *
 * 此模組負責將相鄰的數字與日期單位合併為完整的日期時間詞組。
 * 例如：「2005年」、「12月25日」、「10時30分」等。
 *
 * @author 老雷<leizongmin@gmail.com>
 */
import Segment, { IWord } from '../Segment';
/**
 * 標識此模組為優化器 (Optimizer) 類型，用於分詞系統的模組識別與調度。
 */
export declare const type = "optimizer";
/**
 * 儲存分詞器實例的引用，用於獲取字典和詞性標記 (POS) 等資源。
 */
export declare let segment: Segment;
/**
 * 初始化日期時間優化模組，設定分詞器實例引用。
 * 此函數由分詞系統在載入模組時自動調用。
 *
 * @param {Segment} _segment - 分詞器實例
 */
export declare function init(_segment: any): void;
/**
 * 掃描詞語陣列，將相鄰的「數字 + 日期單位」組合合併為單一日期時間詞。
 * 採用貪婪匹配 (Greedy Matching) 策略，盡可能合併連續的日期時間描述。
 *
 * @param {IWord[]} words - 詞語陣列
 * @param {boolean} [is_not_first] - 是否由管理器調用
 * @returns {IWord[]} 優化後的詞語陣列
 */
export declare function doOptimize(words: IWord[], is_not_first?: boolean): Segment.IWord[];
