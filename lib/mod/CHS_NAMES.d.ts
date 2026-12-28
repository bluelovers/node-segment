/**
 * 中文姓氏模組
 *
 * 提供中文姓氏、名字相關的詞典資料，用於中文分詞系統的人名識別。
 */
import { IDICT } from '../Segment';
/**
 * 中文姓名詞典命名空間
 *
 * 包含單姓、複姓、雙字姓名各部分及單字姓名的詞典資料。
 */
export declare namespace _CHS_NAMES {
    /**
     * 單姓列表
     *
     * 包含常見的單字姓氏，分為有明顯歧義和無明顯歧義兩類。
     */
    const FAMILY_NAME_1: string[];
    /**
     * 複姓列表
     *
     * 包含常見的雙字姓氏，如司馬、上官等。
     */
    const FAMILY_NAME_2: string[];
    /**
     * 雙字姓名第一個字列表
     *
     * 用於構成雙字姓名的第一個字，如「建國」中的「建」。
     */
    const DOUBLE_NAME_1: string[];
    /**
     * 雙字姓名第二個字列表
     *
     * 用於構成雙字姓名的第二個字，如「建國」中的「國」。
     */
    const DOUBLE_NAME_2: string[];
    /**
     * 單字姓名列表
     *
     * 用於構成單字姓名的字，如「偉」、「芳」等。
     */
    const SINGLE_NAME: string[];
    /**
     * 不重複單字姓名列表
     *
     * 包含不應重複使用的單字姓名，用於避免姓名重複。
     */
    const SINGLE_NAME_NO_REPEAT: string[];
    /**
     * 共享姓名字列表
     *
     * 包含可在姓氏和名字中共享使用的字，如「濟」。
     */
    const SHARE_NAME: string[];
    /**
     * 將字串陣列轉換為字典格式
     *
     * 將輸入的字串陣列轉換為 IDICT<number> 格式的字典，
     * 其中鍵為字串，值為字串長度。
     *
     * @param {string[]} a - 輸入的字串陣列
     * @param {number} n - 字串長度值
     * @returns {IDICT<number>} 轉換後的字典
     */
    function p(a: string[], n: number): IDICT<number>;
}
/**
 * 單姓字典
 *
 * 將單姓列表轉換為字典格式，用於快速查找。
 */
export declare const FAMILY_NAME_1: IDICT<number>;
/**
 * 複姓字典
 *
 * 將複姓列表轉換為字典格式，用於快速查找。
 */
export declare const FAMILY_NAME_2: IDICT<number>;
/**
 * 雙字姓名第一個字字典
 *
 * 將雙字姓名第一個字列表與共享姓名字合併後轉換為字典格式。
 */
export declare const DOUBLE_NAME_1: IDICT<number>;
/**
 * 雙字姓名第二個字字典
 *
 * 將雙字姓名第二個字列表與共享姓名字合併後轉換為字典格式。
 */
export declare const DOUBLE_NAME_2: IDICT<number>;
/**
 * 單字姓名字典
 *
 * 將單字姓名列表與共享姓名字合併後轉換為字典格式。
 */
export declare const SINGLE_NAME: IDICT<number>;
/**
 * 不重複單字姓名字典
 *
 * 將不重複單字姓名列表轉換為字典格式。
 */
export declare const SINGLE_NAME_NO_REPEAT: IDICT<number>;
declare const _default: typeof import("./CHS_NAMES");
export default _default;
