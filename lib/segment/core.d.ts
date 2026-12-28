/**
 * 分詞器核心類別模組 (Segmenter Core Class Module)
 *
 * 提供中文分詞的核心功能實作。
 *
 * @author 老雷<leizongmin@gmail.com>
 */
import { TableDictBlacklist } from '@novel-segment/table-blacklist';
import { AbstractTableDictCore } from '@novel-segment/table-core-abstract';
import { TableDict } from '@novel-segment/table-dict';
import { TableDictStopword } from '@novel-segment/table-stopword';
import { TableDictSynonym } from '@novel-segment/table-synonym';
import { ISubOptimizer, ISubTokenizer, Optimizer, Tokenizer } from '../mod/index';
import { IWordDebug } from '../util/index';
import { IDICT, IDICT2, IDICT_BLACKLIST, IDICT_STOPWORD, IDICT_SYNONYM, IOptionsDoSegment, IOptionsSegment, ISPLIT, ISPLIT_FILTER } from './types';
import { ITSTypeAndStringLiteral } from 'ts-type/lib/helper/string';
import { ITSOverwrite, ITSPartialRecord } from 'ts-type/lib/type/record';
import { POSTAG } from '@novel-segment/postag/lib/postag/ids';
import { EnumDictDatabase, IWord } from '@novel-segment/types';
/**
 * 分詞器核心類別 (Segmenter Core Class)
 *
 * 建立分詞器介面，提供中文分詞的核心功能。
 * 包含字典管理、分詞模組載入、分詞執行等功能。
 */
export declare class SegmentCore {
    /**
     * 分段正則表達式
     *
     * 由於 segment 是利用對內容的前後文分析來進行分詞，
     * 所以如何切割段落對於結果就會產生不同影響。
     *
     * 支援類型：
     * - `RegExp` 正則表達式
     * - 具有 `.[Symbol.split](input: string, limit?: number) => string[]` 的物件
     *
     * @type {Segment.ISPLIT}
     */
    SPLIT: ISPLIT;
    /**
     * 分段過濾器
     *
     * 分段之後，如果符合以下條件，則直接忽略分析。
     * 支援 `RegExp` 或具有 `.test(input: string) => boolean` 的物件。
     *
     * @type {Segment.ISPLIT_FILTER}
     */
    SPLIT_FILTER: ISPLIT_FILTER;
    /**
     * 詞性標記
     *
     * 詞性常數定義，用於標記分詞結果的詞性。
     *
     * @type {POSTAG}
     */
    POSTAG: typeof POSTAG;
    /**
     * 字典表
     *
     * 儲存各類字典資料，包括分隔詞、同義詞等。
     *
     * @type {Object}
     */
    DICT: {
        STOPWORD?: IDICT_STOPWORD;
        SYNONYM?: IDICT_SYNONYM;
        [key: string]: IDICT;
    } & ITSPartialRecord<ITSTypeAndStringLiteral<EnumDictDatabase.SYNONYM>, IDICT_SYNONYM> & ITSPartialRecord<ITSTypeAndStringLiteral<EnumDictDatabase.STOPWORD>, IDICT_STOPWORD>;
    /**
     * 模組集合
     *
     * 儲存已載入的分詞模組與優化模組。
     */
    modules: {
        tokenizer: ISubTokenizer[];
        optimizer: ISubOptimizer[];
    };
    /**
     * 分詞器實例
     */
    tokenizer: Tokenizer;
    /**
     * 優化器實例
     */
    optimizer: Optimizer;
    /**
     * 字典資料庫實例
     *
     * 以類型為鍵儲存字典表格實例。
     */
    db: {
        [key: string]: TableDict;
    };
    /**
     * 分詞器選項
     */
    options: IOptionsSegment;
    /**
     * 初始化狀態標記
     */
    inited?: boolean;
    /**
     * 建構函式
     *
     * 初始化分詞器實例。
     *
     * @param {IOptionsSegment} [options={}] - 分詞器選項
     */
    constructor(options?: IOptionsSegment);
    /**
     * 取得字典資料庫實例
     *
     * 根據類型取得對應的字典表格實例。
     *
     * @template R - 字典表格類型
     * @param {EnumDictDatabase.SYNONYM} type - 同義詞字典類型
     * @param {boolean} [autocreate] - 是否自動建立
     * @param {Function} [libTableDict] - 字典表格建構函式
     * @returns {R} 字典表格實例
     */
    getDictDatabase<R extends TableDictSynonym>(type: EnumDictDatabase.SYNONYM, autocreate?: boolean, libTableDict?: {
        new (...argv: any[]): R;
    }): R;
    /**
     * 取得字典資料庫實例
     */
    getDictDatabase<R extends TableDict>(type: EnumDictDatabase.TABLE, autocreate?: boolean, libTableDict?: {
        new (...argv: any[]): R;
    }): R;
    /**
     * 取得字典資料庫實例
     */
    getDictDatabase<R extends TableDictStopword>(type: EnumDictDatabase.STOPWORD, autocreate?: boolean, libTableDict?: {
        new (...argv: any[]): R;
    }): R;
    /**
     * 取得字典資料庫實例
     */
    getDictDatabase<R extends TableDictBlacklist>(type: EnumDictDatabase.BLACKLIST, autocreate?: boolean, libTableDict?: {
        new (...argv: any[]): R;
    }): R;
    /**
     * 取得字典資料庫實例
     */
    getDictDatabase<R extends TableDictBlacklist>(type: EnumDictDatabase.BLACKLIST_FOR_OPTIMIZER, autocreate?: boolean, libTableDict?: {
        new (...argv: any[]): R;
    }): R;
    /**
     * 取得字典資料庫實例
     */
    getDictDatabase<R extends AbstractTableDictCore<any>>(type: string | EnumDictDatabase, autocreate?: boolean, libTableDict?: {
        new (...argv: any[]): R;
    }): R;
    /**
     * 載入分詞模組
     *
     * 載入分詞或優化模組到分詞器中。
     *
     * @param {ISubOptimizer | ISubTokenizer} mod - 模組實例
     * @param {...any} argv - 其他參數
     * @returns {this} 返回實例以支援鏈式呼叫
     */
    use(mod: ISubOptimizer, ...argv: any[]): this;
    use(mod: ISubTokenizer, ...argv: any[]): this;
    use(mod: any, ...argv: any[]): this;
    /**
     * 取得字典資料
     *
     * 根據類型取得對應的字典資料。
     *
     * @param {string} type - 字典類型
     * @returns {IDICT} 字典資料
     */
    getDict(type: ITSTypeAndStringLiteral<EnumDictDatabase.STOPWORD>): IDICT_STOPWORD;
    getDict(type: ITSTypeAndStringLiteral<EnumDictDatabase.SYNONYM>): IDICT_SYNONYM;
    getDict(type: ITSTypeAndStringLiteral<EnumDictDatabase.TABLE>): IDICT<IWord>;
    getDict(type: ITSTypeAndStringLiteral<EnumDictDatabase.BLACKLIST>): IDICT_BLACKLIST;
    getDict(type: ITSTypeAndStringLiteral<EnumDictDatabase.BLACKLIST_FOR_OPTIMIZER>): IDICT_BLACKLIST;
    getDict(type: 'TABLE2'): IDICT2<IWord>;
    getDict(type: ITSTypeAndStringLiteral<EnumDictDatabase>): IDICT;
    getDict(type: unknown): IDICT;
    /**
     * 取得分詞操作選項
     *
     * 合併傳入選項與預設選項。
     *
     * @template T - 選項類型
     * @param {T} [options] - 傳入的選項
     * @returns {T} 合併後的選項
     */
    getOptionsDoSegment<T extends IOptionsDoSegment>(options?: T): T;
    /**
     * 內部方法：取得文字內容
     *
     * 將 Buffer 或字串轉換為純文字字串。
     *
     * @protected
     * @param {string | Buffer} text - 輸入文字
     * @returns {string} 純文字字串
     */
    protected _get_text(text: string | Buffer): string;
    /**
     * 新增黑名單詞語
     *
     * 將詞語加入黑名單，並從主字典中移除。
     *
     * @param {string} word - 要加入黑名單的詞語
     * @param {boolean} [remove] - 是否為移除操作（若為 true 則從黑名單移除）
     * @returns {this} 返回實例以支援鏈式呼叫
     */
    addBlacklist(word: string, remove?: boolean): this;
    /**
     * 執行黑名單過濾
     *
     * 根據黑名單移除主字典中的詞語。
     *
     * @returns {this} 返回實例以支援鏈式呼叫
     */
    doBlacklist(): this;
    /**
     * 列出可用模組
     *
     * 列出已載入的啟用與停用模組。
     *
     * @param {IOptionsDoSegment} [options={}] - 分詞選項
     * @returns {Object} 模組列表物件
     */
    listModules(options?: IOptionsDoSegment): {
        enable: {
            tokenizer: ISubTokenizer[];
            optimizer: ISubOptimizer[];
        };
        disable: {
            tokenizer: ISubTokenizer[];
            optimizer: ISubOptimizer[];
        };
    };
    /**
     * 執行分詞
     *
     * 對輸入文字進行分詞處理。
     *
     * @param {string | Buffer} text - 要分詞的文字
     * @param {Object} options - 分詞選項
     *   - {Boolean} simple - 是否僅返回單詞內容
     *   - {Boolean} stripPunctuation - 去除標點符號
     *   - {Boolean} convertSynonym - 轉換同義詞
     *   - {Boolean} stripStopword - 去除分隔詞
     * @returns {Array} 分詞結果陣列
     */
    doSegment(text: string | Buffer, options: ITSOverwrite<IOptionsDoSegment, {
        simple: true;
    }>): string[];
    doSegment(text: string | Buffer, options?: IOptionsDoSegment): IWord[];
    /**
     * 轉換同義詞（帶計數）
     *
     * 將分詞結果中的詞語轉換為其標準同義詞，並返回轉換計數。
     *
     * @param {IWordDebug[]} ret - 分詞結果陣列
     * @param {true} showcount - 是否顯示計數
     * @returns {Object} 包含計數與列表的物件
     */
    convertSynonym(ret: IWordDebug[], showcount: true): {
        count: number;
        list: IWordDebug[];
    };
    /**
     * 轉換同義詞
     *
     * 將分詞結果中的詞語轉換為其標準同義詞。
     *
     * @param {IWordDebug[]} ret - 分詞結果陣列
     * @param {boolean} [showcount] - 是否顯示計數
     * @returns {IWordDebug[]} 轉換後的分詞結果
     */
    convertSynonym(ret: IWordDebug[], showcount?: boolean): IWordDebug[];
    /**
     * 將單詞陣列連接成字串
     *
     * 將分詞結果陣列連接成一個字串。
     *
     * @param {Array<IWord | string>} words - 單詞陣列
     * @param {...any} argv - 其他參數
     * @returns {string} 連接後的字串
     */
    stringify(words: Array<IWord | string>, ...argv: any[]): string;
    /**
     * 將單詞陣列連接成字串（靜態方法）
     *
     * 靜態方法版本的 stringify。
     *
     * @param {Array<IWord | string>} words - 單詞陣列
     * @param {...any} argv - 其他參數
     * @returns {string} 連接後的字串
     */
    static stringify(words: Array<IWord | string>, ...argv: any[]): string;
    /**
     * 根據某個單詞或詞性來分割單詞陣列
     *
     * 將分詞結果根據指定的單詞或詞性進行分割。
     *
     * @param {IWord[]} words - 單詞陣列
     * @param {string | number} s - 用於分割的單詞或詞性
     * @param {...any} argv - 其他參數
     * @returns {IWord[]} 分割後的單詞陣列
     */
    split(words: IWord[], s: string | number, ...argv: any[]): IWord[];
    /**
     * 在單詞陣列中查找某個單詞或詞性所在的位置
     *
     * 搜尋分詞結果中指定單詞或詞性的位置。
     *
     * @param {IWord[]} words - 單詞陣列
     * @param {string | number} s - 要查找的單詞或詞性
     * @param {number} [cur] - 開始位置
     * @param {...any} argv - 其他參數
     * @returns {number} 找到的索引位置，找不到則返回 -1
     */
    indexOf(words: IWord[], s: string | number, cur?: number, ...argv: any[]): number;
}
/** 匯出類型 */
export { IDICT, IDICT2, IDICT_BLACKLIST, IDICT_STOPWORD, IDICT_SYNONYM, IOptionsDoSegment, IOptionsSegment, ISPLIT, ISPLIT_FILTER, IWord };
export default SegmentCore;
