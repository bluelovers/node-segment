import { SubSModuleTokenizer } from '../mod';
import { IWord } from '../Segment';
/**
 * 單字切分模組
 *
 * 此模組不包含在模組列表內，需要手動指定。
 * 用於將未識別的詞語切分為單個字元。
 *
 * @author 老雷<leizongmin@gmail.com>
 */
export declare class SingleTokenizer extends SubSModuleTokenizer {
    /**
     * 對未識別的單詞進行分詞
     *
     * 遍歷單詞陣列，將未識別的詞語（詞性為空或 0）切分為單字。
     * 已識別的詞語保持不變。
     *
     * @param {IWord[]} words - 單詞陣列
     * @returns {IWord[]} 切分後的單詞陣列
     */
    split(words: IWord[]): IWord[];
    /**
     * 單字切分
     *
     * 將文本切分為單個字元，每個字元標記為未知詞性（UNK）。
     * 使用 uni-string 庫處理 Unicode 字元邊界。
     *
     * @param {string} text - 要切分的文本
     * @param {number} [cur] - 開始位置
     * @returns {IWord[]} 單字陣列
     */
    splitSingle(text: string, cur?: number): IWord[];
}
export declare const init: typeof SingleTokenizer.init;
export declare const type = "tokenizer";
export default SingleTokenizer;
