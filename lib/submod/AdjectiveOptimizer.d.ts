import { SubSModuleOptimizer } from '../mod';
import { IWordDebug } from '../util';
/**
 * 形容詞優化模組 (Adjective Optimizer)
 *
 * 把一些錯認為名詞的詞標註為形容詞，或者對名詞作定語的情況。
 * 主要處理顏色詞的形容詞轉換，例如：
 * - 「紅色的」中的「紅」應為形容詞
 * - 「黑色眼睛」中的「黑色」應為形容詞
 * - 「純金」中的「純」應為形容詞
 */
export declare class AdjectiveOptimizer extends SubSModuleOptimizer {
    name: string;
    /**
     * 掃描詞語陣列，根據上下文將部分名詞轉換為形容詞。
     * 主要處理規則：
     * - 顏色詞 + 助詞「的」→ 顏色詞標記為形容詞
     * - 顏色詞 + 名詞性詞語 → 顏色詞標記為形容詞
     * - 「純」+ 髮色詞 → 「純」標記為形容詞
     *
     * @override
     * @param {IWordDebug[]} words - 詞語陣列
     * @returns {IWordDebug[]} 優化後的詞語陣列
     */
    doOptimize(words: IWordDebug[]): IWordDebug[];
    /**
     * 檢查給定的詞性是否屬於名詞性詞語類別。
     * 包括：普通名詞、時間詞、外文字、其他專名、人名、地名、URL 等。
     *
     * @param {number | number[]} pos - 詞性標記
     * @returns {boolean} 是否為名詞性詞語
     */
    isNominal(pos: number | number[]): boolean;
}
export declare const init: typeof AdjectiveOptimizer.init;
export declare const type = "optimizer";
export default AdjectiveOptimizer;
