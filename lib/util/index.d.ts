/**
 * Created by user on 2018/4/17/017.
 */
import { debug_token, IWordDebug, IWordDebugInfo, toHex, token_add_info } from './debug';
import { InspectOptions } from 'util';
export { IWordDebug, IWordDebugInfo, debug_token, toHex, token_add_info };
/**
 * 以 inspect 格式化除錯參數陣列（預設啟用色彩）
 */
export declare function debug_inspect(argv: any[], options?: InspectOptions): string[];
/** 以彩色 inspect 格式輸出除錯訊息 */
export declare function debug(...argv: any[]): void;
/** 以自訂 inspect 選項輸出除錯訊息 */
export declare function debug_options(argv: any[], options?: InspectOptions): void;
/**
 * 檢查 n 是否帶有 argv 中任一位元遮罩（任一命中即回傳該命中值，全未命中回傳 0）
 *
 * 未傳入遮罩時直接回傳 n 本身。
 */
export declare function hexAndAny(n: number, p?: number, ...argv: number[]): number;
/**
 * 檢查 n 是否同時帶有全部 argv 位元遮罩（全數命中回傳命中組合，任一未命中回傳 0）
 *
 * 未傳入遮罩時直接回傳 n 本身。
 */
export declare function hexAnd(n: number, p?: number, ...argv: number[]): number;
/** 將 argv 的位元遮罩全部疊加（OR）到 n 上 */
export declare function hexOr(n: number, p?: number, ...argv: number[]): number;
