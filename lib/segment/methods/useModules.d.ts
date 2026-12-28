/**
 * 模組載入模組
 *
 * 提供分詞模組的載入與註冊功能。
 */
import SegmentCore from '../core';
import { ISubOptimizer } from '../../mod/Optimizer';
import { ISubTokenizer } from '../../mod/Tokenizer';
/**
 * 檢查模組是否應被忽略
 *
 * 判斷模組是否在停用列表中。
 *
 * @template T - 分詞器類型
 * @param {T} me - 分詞器實例
 * @param {ISubOptimizer | ISubTokenizer | any} mod - 模組實例
 * @param {...any} argv - 其他參數
 * @returns {boolean} 是否應忽略
 */
export declare function _isIgnoreModules<T extends SegmentCore>(me: T, mod: ISubOptimizer | ISubTokenizer | any, ...argv: any[]): boolean;
/**
 * 輸出模組忽略警告
 *
 * 當嘗試載入已停用的模組時輸出警告訊息。
 *
 * @param {any} mod - 被忽略的模組
 */
export declare function _warnIgnoreModules(mod: any): void;
/**
 * 載入模組
 *
 * 初始化並註冊分詞模組到分詞器中。
 *
 * @template T - 分詞器類型
 * @param {T} me - 分詞器實例
 * @param {ISubOptimizer | ISubTokenizer | any} mod - 模組實例
 * @param {...any} argv - 其他參數
 * @returns {T} 分詞器實例
 * @throws {TypeError} 當模組類型無效時拋出錯誤
 */
export declare function useModules<T>(me: T, mod: ISubOptimizer | ISubTokenizer | any, ...argv: any[]): T;
