/**
 * 同義詞轉換模組
 *
 * 將分詞結果中的詞語轉換為其標準同義詞。
 */
import { IWordDebug } from '../../util/debug';
import { IDICT, IDICT_SYNONYM } from '../types';
import { ITSOverwrite } from 'ts-type';
import { POSTAG } from '@novel-segment/postag/lib/postag/ids';
import { IWord } from '@novel-segment/types';
/**
 * 同義詞轉換選項介面
 */
interface IOptions {
    /**
     * 是否顯示轉換計數（用於除錯）
     */
    showcount?: boolean;
    /**
     * 同義詞字典
     */
    DICT_SYNONYM: IDICT_SYNONYM;
    /**
     * 主字典表格
     */
    DICT_TABLE: IDICT<IWord>;
    /**
     * 詞性標記
     */
    POSTAG: typeof POSTAG;
}
/**
 * 帶計數的同義詞轉換結果介面
 */
export interface IConvertSynonymWithShowcount {
    /**
     * 轉換次數
     */
    count: number;
    /**
     * 轉換後的詞語列表
     */
    list: IWordDebug[];
}
/**
 * 轉換同義詞（帶計數）
 *
 * 將分詞結果中的詞語轉換為其標準同義詞，並返回轉換計數。
 *
 * @param {IWordDebug[]} ret - 分詞結果陣列
 * @param {Object} options - 轉換選項
 * @param {true} options.showcount - 必須為 true 以啟用計數
 * @returns {Object} 包含計數與列表的物件
 */
export declare function convertSynonym(ret: IWordDebug[], options: ITSOverwrite<IOptions, {
    showcount: true;
}>): {
    count: number;
    list: IWordDebug[];
};
/**
 * 轉換同義詞
 *
 * 將分詞結果中的詞語轉換為其標準同義詞。
 *
 * @param {IWordDebug[]} ret - 分詞結果陣列
 * @param {IOptions} [options] - 轉換選項
 * @returns {IWordDebug[]} 轉換後的分詞結果
 */
export declare function convertSynonym(ret: IWordDebug[], options?: IOptions): IWordDebug[];
export {};
