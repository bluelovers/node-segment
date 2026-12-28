/**
 * 分詞器類型定義模組
 *
 * 定義分詞器所需的各種介面與類型。
 *
 * Created by user on 2019/6/26.
 */
import { IOptions as IOptionsTableDict } from '@novel-segment/table-core-abstract';
import { TableDict } from '@novel-segment/table-dict';
import { ENUM_SUBMODS_NAME } from '../mod/index';
import { IUseDefaultOptions } from '../defaults/index';
/** 重新匯出 IWord 類型 */
export { IWord } from '@novel-segment/types';
/**
 * 分段器類型
 *
 * 用於將文本分割成多個段落的物件。
 * 可以是 RegExp、字串或實作 Symbol.split 介面的物件。
 */
export type ISPLIT = RegExp | string | {
    [Symbol.split](input: string, limit?: number): string[];
};
/**
 * 分段過濾器類型
 *
 * 用於判斷段落是否應被忽略的物件。
 * 可以是 RegExp 或實作 test 介面的物件。
 */
export type ISPLIT_FILTER = RegExp | {
    test(input: string): boolean;
};
/**
 * 字典介面
 *
 * 以字串為鍵的通用字典結構。
 *
 * @template T - 值的類型
 */
export interface IDICT<T = any> {
    [key: string]: T;
}
/**
 * 二維字典介面
 *
 * 以數字為鍵的第一層字典，值為另一個字典結構。
 * 用於按長度分組儲存詞條。
 *
 * @template T - 內層字典值的類型
 */
export interface IDICT2<T = any> {
    [key: number]: IDICT<T>;
}
/**
 * 分詞器選項介面
 *
 * 定義分詞器的配置選項。
 */
export interface IOptionsSegment extends IOptionsTableDict, IUseDefaultOptions {
    /**
     * 字典資料庫陣列
     *
     * 用於初始化分詞器的字典表格實例。
     */
    db?: TableDict[];
    /**
     * 分詞操作的預設選項
     *
     * 執行 doSegment 時的預設選項。
     */
    optionsDoSegment?: IOptionsDoSegment;
    /**
     * 最大區塊數量
     *
     * 限制分詞處理的最大區塊數。
     */
    maxChunkCount?: number;
    /**
     * 最小區塊數量
     *
     * 限制分詞處理的最小區塊數。
     */
    minChunkCount?: number;
    /**
     * 停用的模組列表
     *
     * 要停用的分詞或優化模組名稱。
     */
    disableModules?: (ENUM_SUBMODS_NAME | unknown)[];
}
/**
 * 同義詞字典類型
 *
 * 儲存詞語對應到其同義詞的對應關係。
 */
export type IDICT_SYNONYM = IDICT<string>;
/**
 * 分隔詞字典類型
 *
 * 儲存分隔詞及其存在狀態。
 */
export type IDICT_STOPWORD = IDICT<boolean>;
/**
 * 黑名單字典類型
 *
 * 儲存黑名單詞語及其存在狀態。
 */
export type IDICT_BLACKLIST = IDICT<boolean>;
/**
 * 分詞操作選項介面
 *
 * 定義執行分詞操作時可設定的選項。
 */
export interface IOptionsDoSegment {
    /**
     * 簡化輸出模式
     *
     * 若為 true，僅返回詞語內容而不包含詞性等額外資訊。
     */
    simple?: boolean;
    /**
     * 移除標點符號
     *
     * 若為 true，從結果中移除標點符號。
     */
    stripPunctuation?: boolean;
    /**
     * 轉換同義詞
     *
     * 若為 true，將詞語轉換為其標準同義詞。
     */
    convertSynonym?: boolean;
    /**
     * 移除分隔詞
     *
     * 若為 true，從結果中移除分隔詞。
     */
    stripStopword?: boolean;
    /**
     * 移除空白
     *
     * 若為 true，從結果中移除空白字元。
     */
    stripSpace?: boolean;
    /**
     * 停用的模組列表
     *
     * 本次操作要停用的模組名稱。
     */
    disableModules?: (ENUM_SUBMODS_NAME | unknown)[];
}
