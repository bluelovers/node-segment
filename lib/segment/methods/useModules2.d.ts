/**
 * 模組載入模組（擴充版）
 *
 * 提供分詞模組的載入功能，支援字串名稱與陣列格式。
 */
import { ISubOptimizer } from '../../mod/Optimizer';
import { ISubTokenizer } from '../../mod/Tokenizer';
/**
 * 載入模組（擴充版）
 *
 * 支援多種輸入格式的模組載入：
 * - 模組實例物件
 * - 模組名稱字串（從內建模組中查找）
 * - 模組陣列（批次載入）
 *
 * @template T - 分詞器類型
 * @param {T} me - 分詞器實例
 * @param {ISubOptimizer | ISubTokenizer | string | any[]} mod - 模組實例、名稱或陣列
 * @param {...any} argv - 其他參數
 * @returns {T} 分詞器實例
 *
 * @example
 * ```typescript
 * // 載入單一模組 / Load single module
 * useModules(segment, 'DatetimeOptimizer');
 *
 * // 載入模組陣列 / Load module array
 * useModules(segment, ['DatetimeOptimizer', 'EmailOptimizer']);
 *
 * // 載入模組實例 / Load module instance
 * useModules(segment, new DatetimeOptimizer());
 * ```
 */
export declare function useModules<T>(me: T, mod: ISubOptimizer | ISubTokenizer | any | string | (ISubTokenizer | ISubOptimizer | string)[], ...argv: any[]): T;
