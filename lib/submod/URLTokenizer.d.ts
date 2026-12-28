import Segment, { IWord } from '../Segment';
/**
 * URL 識別模組
 *
 * 掃描文本中的 URL 網址並進行分詞標記。
 * 支援的協議包括：http、https、ftp、news、telnet
 *
 * @author 老雷<leizongmin@gmail.com>
 */
/**
 * 模組類型
 */
export declare const type = "tokenizer";
/**
 * 分詞器實例引用
 *
 * 用於存取詞性標記定義等資源。
 */
export declare let segment: Segment;
/**
 * 模組初始化
 *
 * 設定分詞器實例引用。
 *
 * @param {Segment} _segment - 分詞接口
 */
export declare function init(_segment: Segment): void;
/**
 * 對未識別的單詞進行分詞
 *
 * 遍歷單詞陣列，識別並標記其中的 URL 網址。
 * 僅對未識別的詞（詞性為 0 或負數）進行處理。
 *
 * @param {IWord[]} words - 單詞陣列
 * @returns {IWord[]} 分詞後的單詞陣列
 */
export declare function split(words: IWord[]): IWord[];
/**
 * URL 匹配結果介面
 */
interface IUrlMatch {
    /** URL 文字 */
    w: string;
    /** 開始位置 */
    c: number;
}
/**
 * 匹配包含的網址，返回相關資訊
 *
 * 掃描文本中的 URL，返回所有匹配的 URL 及其位置資訊。
 * 匹配規則：以協議頭（如 http://）開始，遇到非 URL 字元結束。
 *
 * @param {string} text - 文本
 * @param {number} [cur] - 開始位置
 * @returns {IUrlMatch[]} 返回格式 {w: '網址', c: 開始位置}
 */
export declare function matchURL(text: string, cur?: number): IUrlMatch[];
export {};
