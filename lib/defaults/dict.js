"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useDefaultDicts = useDefaultDicts;
exports.useDefaultSynonymDict = useDefaultSynonymDict;
exports.useDefaultBlacklistDict = useDefaultBlacklistDict;
/**
 * 載入預設字典集合
 *
 * @param segment - 分詞器實例
 * @param options - 預設字典選項
 * @returns 分詞器實例
 */
function useDefaultDicts(segment, options = {}) {
    if (!options.nodict) {
        /** 字典文件 */
        segment
            //.loadDict('jieba') <=== bad file
            .loadDict('char')
            /** 盘古词典 */
            .loadDict('pangu/phrases')
            .loadDict('pangu/phrases2')
            .loadDict('phrases/*')
            .loadDict('dict')
            .loadDict('dict2')
            .loadDict('dict3')
            .loadDict('dict4')
            .loadDict('pangu/dict005')
            .loadDict('pangu/dict006')
            //.loadDict('synonym/后')
            //.loadDict('synonym/參')
            //.loadDict('synonym/发')
            .loadDict('dict_synonym/*')
            //.loadDict('pangu/wildcard', 'WILDCARD', true)   // 通配符
            /** 停止符 */
            .loadStopwordDict('stopword')
            .loadDict('lazy/dict_synonym')
            /*
            .loadDict('names/area')
            .loadDict('names/job')
            .loadDict('names/food')

            .loadDict('names/other')
            .loadDict('names/jp')
            .loadDict('names/zh')
            .loadDict('names/en')
            .loadDict('names/name')
             */
            .loadDict('names/*')
            .loadDict('lazy/*')
            .loadDict('pangu/num')
            .loadDict('lazy/badword')
            .loadDict('pangu/wildcard', 'WILDCARD', true);
        useDefaultSynonymDict(segment, options);
        useDefaultBlacklistDict(segment, options);
        segment.doBlacklist();
    }
    return segment;
}
/**
 * 載入預設同義詞字典
 *
 * @param segment - 分詞器實例
 * @param options - 預設字典選項
 * @returns 分詞器實例
 */
function useDefaultSynonymDict(segment, options = {}) {
    if (!options.nodict) {
        segment
            /** 同义词 */
            .loadSynonymDict('synonym')
            .loadSynonymDict('zht.synonym', false);
        if (options.nodeNovelMode) {
            segment
                .loadSynonymDict('badword.synonym', false)
                .loadSynonymDict('zht.common.synonym', false);
        }
    }
    return segment;
}
/**
 * 載入預設黑名單字典
 *
 * @param segment - 分詞器實例
 * @param options - 預設字典選項
 * @returns 分詞器實例
 */
function useDefaultBlacklistDict(segment, options = {}) {
    if (!options.nodict) {
        segment
            .loadBlacklistDict('blacklist')
            .loadBlacklistOptimizerDict('blacklist.name')
            .loadBlacklistSynonymDict('blacklist.synonym');
    }
    return segment;
}
//# sourceMappingURL=dict.js.map