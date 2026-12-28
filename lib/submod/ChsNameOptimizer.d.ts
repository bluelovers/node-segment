/**
 * 人名優化模組 (Chinese Name Optimizer)
 *
 * 此模組負責識別與合併中文人名，採用兩遍掃描策略：
 * 第一遍處理複雜的人名組合（如三字名、帶前綴的稱呼）；
 * 第二遍處理簡單的「姓 + 名」組合。
 *
 * @author 老雷<leizongmin@gmail.com>
 * @version 0.1
 */
import { SubSModuleOptimizer } from '../mod';
import { IDICT, IWord } from '../Segment';
/**
 * 中文人名優化器 (Chinese Name Optimizer)
 *
 * @todo 支援 XX氏格式（如陳氏、李氏）
 */
export declare class ChsNameOptimizer extends SubSModuleOptimizer {
    /**
     * 分詞字典表 (Segmentation Dictionary Table)
     *
     * 儲存所有已知的詞語及其詞性標記，用於驗證合併後的詞是否已存在。
     *
     * @protected
     */
    protected _TABLE: IDICT<IWord>;
    name: string;
    /**
     * 初始化模組所需的字典快取，包括主字典與黑名單字典。
     * 黑名單用於防止錯誤的人名合併（如「於是」不應被識別為人名）。
     *
     * @override
     * @protected
     */
    _cache(): void;
    /**
     * 判斷給定的詞是否存在於優化器黑名單 (Blacklist) 中，
     * 黑名單中的詞不會被合併為人名。
     *
     * @param {string} nw - 待檢查的詞
     * @returns {boolean} 是否在黑名單中
     */
    isBlackList(nw: string): boolean;
    /**
     * 檢查多個詞合併後是否不在黑名單中，即可進行合併。
     *
     * @param {...string[]} words - 待合併的詞
     * @returns {true | null} 可合併返回 true，否則返回 null
     */
    isMergeable2(...words: string[]): boolean;
    /**
     * 檢查兩個相鄰詞是否可以合併，需滿足：
     * 1. 兩詞都存在
     * 2. 合併後的詞不在黑名單中
     *
     * @param {IWord} word - 當前詞
     * @param {IWord} nextword - 下一個詞
     * @returns {true | null} 可合併返回 true，否則返回 null
     */
    isMergeable(word: IWord, nextword: IWord): boolean;
    /**
     * 只有新詞屬於人名或未知詞時才會合併；
     * 此方法用於過濾掉已有明確詞性且非人名的詞組。
     *
     * @template W - 詞的類型，可以是字串或字串陣列
     * @param {W} ws - 詞或詞陣列
     * @param {Function} [cb] - 回調函數，可自訂處理邏輯
     * @returns {IWord | boolean | void} 驗證結果
     */
    validUnknownNewWord<W extends string | string[]>(ws: W, cb?: (nw: string, ew: IWord, ws: W) => IWord | boolean | void): true | IWord;
    /**
     * 檢查給定的字是否為中文姓氏 (Surname)。
     * 包含單字姓氏（如：王、李）和複姓（如：歐陽、司馬）。
     *
     * @param {string} w - 待檢查的字
     * @returns {boolean} 是否為姓氏
     */
    isFamilyName(w: string): boolean;
    /**
     * 檢查兩個字是否構成有效的雙字名 (Double-Character Given Name)。
     * 使用預定義的雙字名首字和次字對照表進行驗證。
     *
     * @param {string} w1 - 名的第一個字
     * @param {string} w2 - 名的第二個字
     * @returns {boolean} 是否為雙字名
     */
    isDoubleName(w1: string, w2: string): boolean;
    /**
     * 判斷是否為可重複的單字名疊字 (Reduplicated Given Name) 形式（如「明明」、「麗麗」）。
     * 某些單字名可以疊字使用，某些則不行。
     *
     * @param {string} w1 - 第一個字
     * @param {string} w2 - 第二個字
     * @returns {boolean} 是否為可重複的單字名疊字
     */
    isSingleNameRepeat(w1: string, w2: string): boolean;
    /**
     * 檢查給定的字是否可作為單字名使用。
     *
     * @param {string} w1 - 待檢查的字
     * @returns {boolean} 是否為單字名
     */
    isSingleName(w1: string): boolean;
    /**
     * 檢查給定的字是否為不可重複的單字名。
     * 這些字作為名字時不能以疊字形式出現。
     *
     * @param {string} w1 - 待檢查的字
     * @returns {boolean} 是否為不可重複的單字名
     */
    isSingleNameNoRepeat(w1: string): boolean;
    /**
     * 檢查兩個字是否構成有效的名字（單字名疊字或雙字名）。
     *
     * @param {string} w1 - 第一個字
     * @param {string} w2 - 第二個字
     * @returns {boolean} 是否為有效的名字組合
     */
    isFirstName(w1: string, w2: string): boolean;
    /**
     * 使用兩遍掃描策略識別與合併中文人名：
     *
     * **第一遍掃描**：處理複雜情況
     * - 三字人名（姓 + 雙字名）
     * - 帶前綴的稱呼（小王、老李）
     * - 姓 + 已識別人名
     * - 未識別詞的名組合
     * - 無歧義的姓 + 名組合
     *
     * **第二遍掃描**：處理簡單情況
     * - 姓 + 單字名
     *
     * @override
     * @param {IWord[]} words - 詞語陣列
     * @returns {IWord[]} 優化後的詞語陣列
     */
    doOptimize(words: IWord[]): IWord[];
}
/**
 * 綁定至 ChsNameOptimizer 類別的靜態 init 方法。
 */
export declare const init: typeof ChsNameOptimizer.init;
/**
 * 繼承自 SubSModuleOptimizer，值為 'optimizer'。
 */
export declare const type = "optimizer";
export default ChsNameOptimizer;
