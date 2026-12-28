import { SubSModuleTokenizer } from '../mod';
import { IDICT, IWord } from '../Segment';
/**
 * 中文人名分詞器 (Chinese Name Tokenizer)
 *
 * 繼承自 SubSModuleTokenizer，專門處理中文人名的識別與分詞，
 * 使用預定義的姓氏與名字對照表進行匹配。
 */
export declare class ChsNameTokenizer extends SubSModuleTokenizer {
    /**
     * 分詞字典表 (Segmentation Dictionary Table)
     *
     * 儲存所有已知的詞語及其詞性標記。
     *
     * @protected
     */
    protected _TABLE: IDICT<IWord>;
    name: string;
    /**
     * 初始化模組所需的字典快取與詞性標記。
     *
     * @override
     * @protected
     */
    _cache(): void;
    /**
     * 遍歷詞語陣列，對未識別的詞（詞性為空）進行人名匹配。
     * 若匹配成功，將詞拆分為人名與非人名部分。
     *
     * @param {IWord[]} words - 詞語陣列
     * @returns {IWord[]} 分詞後的詞語陣列
     */
    split(words: IWord[]): IWord[];
    /**
     * 掃描文本中所有可能的人名，返回人名列表及其位置資訊。
     * 匹配順序：優先匹配複姓，再匹配單姓。
     *
     * 人名格式支援：
     * - 複姓 + 雙字名（如：司馬相如、歐陽菲菲）
     * - 複姓 + 單字名（如：司馬光、歐陽修）
     * - 複姓 + 疊字名（如：上官暖暖）
     * - 單姓 + 雙字名（如：王小明、李美麗）
     * - 單姓 + 單字名（如：王剛、李明）
     * - 單姓 + 疊字名（如：李明明、王麗麗）
     *
     * @param {string} text - 待匹配的文本
     * @param {number} [cur=0] - 開始位置
     * @returns {IWord[]} 人名資訊陣列，格式為 {w: '人名', c: 開始位置}
     */
    matchName(text: string, cur?: number): IWord[];
}
/** ====================================================================== */
/**
 * 綁定至 ChsNameTokenizer 類別的靜態 init 方法。
 */
export declare const init: typeof ChsNameTokenizer.init;
/**
 * 繼承自 SubSModuleTokenizer，值為 'tokenizer'。
 */
export declare const type = "tokenizer";
export default ChsNameTokenizer;
