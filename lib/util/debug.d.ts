/**
 * Created by user on 2018/4/19/019.
 */
import { IWord } from '@novel-segment/types';
/** 調試資訊儲存鍵，掛載於詞元物件上的屬性名稱 */
export declare const SYMBOL_DEBUG_KEY = "_debug";
/**
 * 詞元除錯資訊結構
 *
 * 記錄詞元的轉換來源、除錯旗標與詞性別名等附加資訊。
 */
export type IWordDebugInfo<T extends IWordDebug = IWordDebug> = {
    /** 繁簡同義詞轉換旗標 */
    ZhtSynonymOptimizer?: boolean;
    /** 同義詞轉換旗標 */
    convertSynonym?: boolean;
    /** 由分詞過程自動建立的詞元旗標 */
    autoCreate?: boolean;
    /** 轉換前的原始詞元（深拷貝） */
    _source?: T & IWordDebug;
    /** 在詞語陣列中的索引位置 */
    index?: number;
    /** 英文詞性名稱 */
    ps_en?: string;
    [key: string]: any;
    [key: number]: any;
};
/**
 * 帶除錯資訊的詞元型別
 *
 * 於 IWord 擴充轉換前狀態（ow/op/ops/opp）、同步狀態（os）與詞性別名（ps/pp）等欄位。
 */
export type IWordDebug = IWord & {
    /** 合併此詞的子詞元列表 */
    m?: Array<IWordDebug | string>;
    /** 中文詞性名稱 */
    ps?: string;
    /** 詞性的十六進位表示 */
    pp?: string;
    /** 轉換前的原始詞形 */
    ow?: string;
    /** 轉換前的原始詞性 */
    op?: number;
    /** 轉換前的原始詞性名稱 */
    ops?: string;
    /** 轉換前的原始詞性十六進位表示 */
    opp?: string;
    /** 原始同步狀態標記 */
    os?: boolean;
    [SYMBOL_DEBUG_KEY]?: IWordDebugInfo<IWordDebug>;
};
/**
 * 清除詞元的除錯資訊
 *
 * 刪除除錯附加欄位，僅保留 w、p、f；或以克隆方式僅回傳核心欄位。
 */
export declare function clearTokemDebug(data: IWordDebugInfo, returnClone?: false): data is IWord;
export declare function clearTokemDebug(data: IWordDebugInfo, returnClone?: true): IWord;
/**
 * 寫入詞元除錯資訊
 *
 * 將 attr 合併至詞元的除錯資訊欄位；returnToken 為 true 時回傳詞元本身，否則回傳除錯資訊。
 */
export declare function debugToken<T extends IWordDebug, U extends IWordDebugInfo>(data: T, attr: U & IWordDebugInfo, returnToken: true, ...argv: any[]): T;
export declare function debugToken<T extends IWordDebug, U extends IWordDebugInfo>(data: T, attr?: U & IWordDebugInfo, returnToken?: boolean, ...argv: any[]): U & IWordDebugInfo;
/**
 * 為詞元陣列批次附加索引與詞性別名等除錯資訊
 *
 * 有詞性者直接補寫別名，僅有合併子詞者遞迴處理子詞元。
 */
export declare function debug_token<T extends IWordDebug>(ks: Array<T>, returnSource?: boolean): Array<T | IWordDebug>;
/**
 * 補寫詞元的詞性別名欄位
 *
 * 依詞性代碼填入中文／英文名稱與十六進位表示，並遞迴處理子詞元與轉換來源。
 */
export declare function token_add_info<T extends IWordDebug>(v: T): T;
/**
 * 將詞性位元數值轉為 4 碼大寫十六進位字串（如 0x4000）
 */
export declare function toHex(p: number): string;
