import { Segment } from '../Segment';
import { IUseDefaultOptionsDicts } from './index';
/**
 * 載入預設字典集合
 *
 * @param segment - 分詞器實例
 * @param options - 預設字典選項
 * @returns 分詞器實例
 */
export declare function useDefaultDicts(segment: Segment, options?: IUseDefaultOptionsDicts): Segment;
/**
 * 載入預設同義詞字典
 *
 * @param segment - 分詞器實例
 * @param options - 預設字典選項
 * @returns 分詞器實例
 */
export declare function useDefaultSynonymDict(segment: Segment, options?: IUseDefaultOptionsDicts): Segment;
/**
 * 載入預設黑名單字典
 *
 * @param segment - 分詞器實例
 * @param options - 預設字典選項
 * @returns 分詞器實例
 */
export declare function useDefaultBlacklistDict(segment: Segment, options?: IUseDefaultOptionsDicts): Segment;
