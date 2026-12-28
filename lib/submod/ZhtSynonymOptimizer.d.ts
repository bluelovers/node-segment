/**
 * Created by user on 2018/4/16/016.
 */
import { SubSModuleOptimizer } from '../mod';
import { IDICT, IDICT_SYNONYM, IWord } from '../Segment';
import { IWordDebug } from '../util';
/**
 * 繁體中文同義詞優化器
 *
 * 以詞意來自動轉換 而不需要手動加入字典於 synonym.txt
 * 適用於比較容易需要人工處理的轉換
 *
 * 自動處理 `里|后`
 *
 * 建議在字典內追加人名地名等等名字 來增加準確性
 * 防止轉換錯誤
 *
 * @todo 發于余干松冲准呆只范舍涂
 */
export declare class ZhtSynonymOptimizer extends SubSModuleOptimizer {
    /**
     * 優化器名稱
     */
    name: string;
    /**
     * 同義詞字典快取
     *
     * 儲存詞彙與其對應同義詞的對應表
     *
     * @protected
     */
    protected _SYNONYM?: IDICT_SYNONYM;
    /**
     * 主詞彙表快取
     *
     * 用於查詢詞彙的詞性、頻率等資訊
     *
     * @protected
     */
    protected _TABLE: IDICT<IWord>;
    /**
     * 初始化並快取字典資料
     *
     * 從分段器 (Segment) 中取得各類字典資料並快取至實例屬性，
     * 以避免重複查詢造成的效能損耗。
     *
     * @override
     * @protected
     */
    _cache(): void;
    /**
     * 檢查詞彙是否在同義詞轉換黑名單中
     *
     * 黑名單中的詞彙將不會被自動轉換，用於保護特定詞彙不被錯誤轉換。
     *
     * @param {string} w - 要檢查的詞彙
     * @returns {boolean | null} 若在黑名單中返回 true，否則返回 null
     */
    isSynonymBlacklist(w: string): boolean;
    /**
     * 取得詞彙的同義詞
     *
     * 優先從同義詞字典中查找原始詞彙的對應詞，
     * 若找到的結果本身也有同義詞對應，則繼續遞迴查找。
     *
     * @protected
     * @param {string} w - 原始詞彙
     * @param {string} nw - 預設的新詞彙
     * @returns {string} 最終的同義詞結果
     */
    protected _getSynonym(w: string, nw: string): string;
    /**
     * 執行繁簡轉換優化
     *
     * 此方法為核心優化邏輯，遍歷所有詞彙並根據上下文進行智能轉換。
     *
     * 主要處理的轉換規則：
     * - 「里」→「裡」：根據前後文判斷是否為方位詞
     * - 「后」→「後」：根據前後文判斷是否為時間/方位詞
     * - 「发/發」→「髮」：根據前文判斷是否與頭髮相關
     * - 「于」→「於」：根據前後文判斷是否為介詞
     * - 「么」→「麼」：句末語氣詞轉換
     *
     * @override
     * @template T - 詞彙類型，需繼承 IWordDebug
     * @param {T[]} words - 待優化的詞彙陣列
     * @returns {T[]} 優化後的詞彙陣列
     */
    doOptimize<T extends IWordDebug>(words: T[]): T[];
}
/**
 * 初始化函數
 *
 * 綁定類別的靜態 init 方法，用於建立優化器實例。
 */
export declare const init: typeof ZhtSynonymOptimizer.init;
/**
 * 類型標識
 *
 * 用於識別此模組的類型。
 */
export declare const type = "optimizer";
export default ZhtSynonymOptimizer;
