"use strict";
/**
 * CLI Core - CLI 核心邏輯，用於分詞測試
 *
 * @module novel-segment-cli/core
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.demoSegmentTestCore = demoSegmentTestCore;
exports.normalizeText = normalizeText;
exports.findDiffPositions = findDiffPositions;
exports.testSegmentation = testSegmentation;
/** ============================================================================= */
/** Module Imports Section */
/** ============================================================================= */
const fs_extra_1 = require("fs-extra");
const demo_cache_core_1 = require("../test/lib/demo.cache.core");
const assert_1 = require("@novel-segment/assert");
/** ============================================================================= */
/** Core Functions */
/** ============================================================================= */
/**
 * 執行分詞測試
 *
 * @param options - CLI 選項
 * @returns 測試結果
 */
async function demoSegmentTestCore(options) {
    /** 若有提供檔案則從檔案讀取文字 */
    let text = options.text;
    if (options.file) {
        try {
            text = (0, fs_extra_1.readFileSync)(options.file).toString();
        }
        catch (error) {
            return createErrorResult(`Failed to read input file: ${error.message}`, error.message);
        }
    }
    /** 若有提供檔案則從檔案讀取預期結果 */
    let expected = options.expectedFull;
    if (options.expectedFullFile) {
        try {
            expected = (0, fs_extra_1.readFileSync)(options.expectedFullFile).toString();
        }
        catch (error) {
            return createErrorResult(`Failed to read expected file: ${error.message}`, error.message);
        }
    }
    /** 驗證文字輸入 */
    if (!text || text.trim().length === 0) {
        return createErrorResult('No text provided for segmentation', 'No text provided for segmentation');
    }
    try {
        /** 執行分詞 */
        const coreResult = (0, demo_cache_core_1.demoSegmentCacheCore)(options.file, text, options.debugEach || false, {
            hookData: {
                list_dict: options.dictEntries || [],
                list_synonym: options.synonymEntries || [],
                list_blacklist: options.blacklistWords || [],
            },
        });
        const { ret, output_text, changed } = coreResult;
        const outputWords = ret.map(w => w.w);
        /** 初始化匹配結果 */
        const matchResults = {
            matchExpectedFull: null,
            matchExpectedContains: null,
            matchExpectedContainsNot: null,
            matchExpectedIndexOf: null,
            matchExpectedIndexOfNot: null,
        };
        const matchFailures = {};
        /** 完全匹配比較 */
        let diff = undefined;
        if (expected !== undefined && expected !== null) {
            const normalizedExpected = normalizeText(expected);
            const normalizedActual = normalizeText(output_text);
            matchResults.matchExpectedFull = normalizedExpected === normalizedActual;
            if (!matchResults.matchExpectedFull) {
                diff = {
                    expected: normalizedExpected,
                    actual: normalizedActual,
                    positions: findDiffPositions(normalizedExpected, normalizedActual),
                };
            }
        }
        /** 有序包含匹配 */
        if (options.expectedContains && options.expectedContains.length > 0) {
            const result = checkOrderedContains(outputWords, options.expectedContains);
            matchResults.matchExpectedContains = result.matched;
            if (!result.matched) {
                matchFailures.contains = result.failedWords;
            }
        }
        /** 反向匹配（不應包含） */
        if (options.expectedContainsNot && options.expectedContainsNot.length > 0) {
            const result = checkOrderedContainsNot(outputWords, options.expectedContainsNot);
            matchResults.matchExpectedContainsNot = result.matched;
            if (!result.matched) {
                matchFailures.containsNot = result.failedWords;
            }
        }
        /** 同義詞匹配（字串包含） */
        if (options.expectedIndexOf && options.expectedIndexOf.length > 0) {
            const result = checkIndexOf(output_text, options.expectedIndexOf);
            matchResults.matchExpectedIndexOf = result.matched;
            if (!result.matched) {
                matchFailures.indexOf = result.failedWords;
            }
        }
        /** 同義詞反向匹配（字串不應包含） */
        if (options.expectedIndexOfNot && options.expectedIndexOfNot.length > 0) {
            const result = checkIndexOfNot(output_text, options.expectedIndexOfNot);
            matchResults.matchExpectedIndexOfNot = result.matched;
            if (!result.matched) {
                matchFailures.indexOfNot = result.failedWords;
            }
        }
        /** 判定是否成功 */
        const success = calculateSuccess(matchResults, changed);
        /** 建立訊息 */
        const message = buildMessage(matchResults, changed);
        const result = {
            success,
            changed,
            matchResults,
            result: ret,
            outputText: output_text,
            outputWords,
            message,
            diff,
            matchFailures: Object.keys(matchFailures).length > 0 ? matchFailures : undefined,
        };
        /** 若有指定輸出檔案，寫入 JSON 結果 */
        if (options.outputFile) {
            try {
                (0, fs_extra_1.writeFileSync)(options.outputFile, JSON.stringify(result, null, 2), 'utf8');
            }
            catch (error) {
                result.error = `Failed to write output file: ${error.message}`;
            }
        }
        return result;
    }
    catch (error) {
        return createErrorResult(`Segmentation error: ${error.message}`, error.message);
    }
}
/**
 * 建立錯誤結果
 */
function createErrorResult(message, error) {
    return {
        success: false,
        changed: false,
        matchResults: {
            matchExpectedFull: null,
            matchExpectedContains: null,
            matchExpectedContainsNot: null,
            matchExpectedIndexOf: null,
            matchExpectedIndexOfNot: null,
        },
        result: [],
        outputText: '',
        outputWords: [],
        message,
        error,
    };
}
/**
 * 有序包含匹配檢查
 *
 * 驗證斷詞結果是否按順序包含指定的詞彙。
 */
function checkOrderedContains(actual, expected) {
    try {
        const result = (0, assert_1.lazyMatch)(actual, expected);
        return { matched: result, failedWords: [] };
    }
    catch (error) {
        /** 匹配失敗，計算失敗的詞彙 */
        const failedWords = findFailedWords(actual, expected);
        return { matched: false, failedWords };
    }
}
/**
 * 找出匹配失敗的詞彙
 */
function findFailedWords(actual, expected) {
    let currentIndex = -1;
    const failedWords = [];
    for (const exp of expected) {
        let found = false;
        let foundIndex = -1;
        if (Array.isArray(exp)) {
            /** 多選一：找最接近的匹配 */
            for (const word of exp) {
                const idx = actual.indexOf(word, currentIndex + 1);
                if (idx > currentIndex && (foundIndex === -1 || idx < foundIndex)) {
                    foundIndex = idx;
                    found = true;
                }
            }
        }
        else {
            /** 單一字串 */
            foundIndex = actual.indexOf(exp, currentIndex + 1);
            found = foundIndex > currentIndex;
        }
        if (found) {
            currentIndex = foundIndex;
        }
        else {
            failedWords.push(Array.isArray(exp) ? exp.join('/') : exp);
        }
    }
    return failedWords;
}
/**
 * 反向匹配檢查（不應包含）
 *
 * 驗證斷詞結果不應按順序包含指定的詞彙組合。
 */
function checkOrderedContainsNot(actual, expected) {
    try {
        const result = (0, assert_1.lazyMatchNot)(actual, expected);
        return { matched: result, failedWords: [] };
    }
    catch (error) {
        /** 匹配失敗（找到了不應該存在的組合） */
        const failedWords = findFailedWordsNot(actual, expected);
        return { matched: false, failedWords };
    }
}
/**
 * 找出反向匹配失敗的詞彙（不應出現但出現了）
 */
function findFailedWordsNot(actual, expected) {
    let currentIndex = -1;
    const failedWords = [];
    for (const exp of expected) {
        let found = false;
        let foundIndex = -1;
        if (Array.isArray(exp)) {
            /** 多選一：找最接近的匹配 */
            for (const word of exp) {
                const idx = actual.indexOf(word, currentIndex + 1);
                if (idx > currentIndex && (foundIndex === -1 || idx < foundIndex)) {
                    foundIndex = idx;
                    found = true;
                }
            }
        }
        else {
            /** 單一字串 */
            foundIndex = actual.indexOf(exp, currentIndex + 1);
            found = foundIndex > currentIndex;
        }
        if (found) {
            currentIndex = foundIndex;
            failedWords.push(Array.isArray(exp) ? exp.join('/') : exp);
        }
    }
    return failedWords;
}
/**
 * 同義詞匹配檢查（字串包含）
 *
 * 驗證轉換後的字串是否包含預期的詞彙。
 */
function checkIndexOf(actual, expected) {
    try {
        (0, assert_1.lazyMatchSynonym001)(actual, expected);
        return { matched: true, failedWords: [] };
    }
    catch (error) {
        /** 匹配失敗，計算失敗的詞彙 */
        const failedWords = findFailedIndexOf(actual, expected);
        return { matched: false, failedWords };
    }
}
/**
 * 找出同義詞匹配失敗的詞彙
 */
function findFailedIndexOf(actual, expected) {
    let currentPosition = 0;
    const failedWords = [];
    for (const exp of expected) {
        let found = false;
        let foundPosition = -1;
        if (Array.isArray(exp)) {
            /** 多選一 */
            for (const word of exp) {
                const idx = actual.indexOf(word, currentPosition);
                if (idx >= currentPosition && (foundPosition === -1 || idx < foundPosition)) {
                    foundPosition = idx;
                    found = true;
                }
            }
        }
        else {
            /** 單一字串 */
            foundPosition = actual.indexOf(exp, currentPosition);
            found = foundPosition >= currentPosition;
        }
        if (found) {
            /** 更新位置，跳過已匹配的詞彙長度 */
            const matchedWord = Array.isArray(exp)
                ? exp.find(w => actual.indexOf(w, currentPosition) === foundPosition)
                : exp;
            currentPosition = foundPosition + ((matchedWord === null || matchedWord === void 0 ? void 0 : matchedWord.length) || 0);
        }
        else {
            failedWords.push(Array.isArray(exp) ? exp.join('/') : exp);
        }
    }
    return failedWords;
}
/**
 * 同義詞反向匹配檢查（字串不應包含）
 *
 * 驗證轉換後的字串不應包含特定的詞彙。
 */
function checkIndexOfNot(actual, expected) {
    try {
        (0, assert_1.lazyMatchSynonym001Not)(actual, expected);
        return { matched: true, failedWords: [] };
    }
    catch (error) {
        /** 匹配失敗（找到了不應該存在的詞彙） */
        const failedWords = findFailedIndexOfNot(actual, expected);
        return { matched: false, failedWords };
    }
}
/**
 * 找出同義詞反向匹配失敗的詞彙（不應出現但出現了）
 */
function findFailedIndexOfNot(actual, expected) {
    const failedWords = [];
    for (const exp of expected) {
        if (Array.isArray(exp)) {
            /** 多選一：任何一個找到都算失敗 */
            for (const word of exp) {
                if (actual.includes(word)) {
                    failedWords.push(exp.join('/'));
                    break;
                }
            }
        }
        else {
            /** 單一字串 */
            if (actual.includes(exp)) {
                failedWords.push(exp);
            }
        }
    }
    return failedWords;
}
/**
 * 計算整體成功狀態
 */
function calculateSuccess(matchResults, changed) {
    /** 如果有任何匹配測試失敗，則整體失敗 */
    if (matchResults.matchExpectedFull === false)
        return false;
    if (matchResults.matchExpectedContains === false)
        return false;
    if (matchResults.matchExpectedContainsNot === false)
        return false;
    if (matchResults.matchExpectedIndexOf === false)
        return false;
    if (matchResults.matchExpectedIndexOfNot === false)
        return false;
    /** 如果沒有任何匹配測試，則根據是否變更來判定 */
    if (matchResults.matchExpectedFull === null &&
        matchResults.matchExpectedContains === null &&
        matchResults.matchExpectedContainsNot === null &&
        matchResults.matchExpectedIndexOf === null &&
        matchResults.matchExpectedIndexOfNot === null) {
        return !changed;
    }
    /** 所有執行的匹配測試都通過 */
    return true;
}
/**
 * 建立狀態訊息
 */
function buildMessage(matchResults, changed) {
    const messages = [];
    if (matchResults.matchExpectedFull !== null) {
        messages.push(matchResults.matchExpectedFull
            ? 'Full match: PASSED'
            : 'Full match: FAILED');
    }
    if (matchResults.matchExpectedContains !== null) {
        messages.push(matchResults.matchExpectedContains
            ? 'Contains match: PASSED'
            : 'Contains match: FAILED');
    }
    if (matchResults.matchExpectedContainsNot !== null) {
        messages.push(matchResults.matchExpectedContainsNot
            ? 'Contains-not match: PASSED'
            : 'Contains-not match: FAILED');
    }
    if (matchResults.matchExpectedIndexOf !== null) {
        messages.push(matchResults.matchExpectedIndexOf
            ? 'Index-of match: PASSED'
            : 'Index-of match: FAILED');
    }
    if (matchResults.matchExpectedIndexOfNot !== null) {
        messages.push(matchResults.matchExpectedIndexOfNot
            ? 'Index-of-not match: PASSED'
            : 'Index-of-not match: FAILED');
    }
    if (messages.length === 0) {
        return changed
            ? 'Text was changed during segmentation (no validation tests provided)'
            : 'Text was not changed during segmentation';
    }
    return messages.join('; ');
}
/**
 * 正規化文字以進行比較
 *
 * @param text - 要正規化的文字
 * @returns 正規化後的文字
 */
function normalizeText(text) {
    if (!text)
        return '';
    return text
        /** 移除前後空白 */
        .replace(/^\s+|\s+$/g, '')
        /** 統一換行符號為 \n */
        .replace(/\r\n/g, '\n')
        /** 移除剩餘的 CR */
        .replace(/\r/g, '\n');
}
/**
 * 找出兩個字串之間的差異位置
 *
 * @param expected - 預期字串
 * @param actual - 實際字串
 * @returns 差異位置陣列
 */
function findDiffPositions(expected, actual) {
    const positions = [];
    const maxLen = Math.max(expected.length, actual.length);
    let i = 0;
    while (i < maxLen) {
        const expChar = expected[i] || '';
        const actChar = actual[i] || '';
        if (expChar !== actChar) {
            /** 找出差異的範圍 */
            let start = i;
            let expDiff = '';
            let actDiff = '';
            while (i < maxLen && (expected[i] || '') !== (actual[i] || '')) {
                expDiff += expected[i] || '';
                actDiff += actual[i] || '';
                i++;
            }
            positions.push({
                start,
                end: i,
                expected: expDiff,
                actual: actDiff,
            });
        }
        else {
            i++;
        }
    }
    return positions;
}
/**
 * 建立供 AI 代理使用的測試結果
 *
 * @param text - 要分詞的文字
 * @param expectedFull - 預期結果（選填）
 * @param options - 其他選項
 * @returns 測試結果
 */
async function testSegmentation(text, expectedFull, options) {
    return demoSegmentTestCore({
        ...options,
        text,
        expectedFull,
    });
}
exports.default = {
    demoSegmentTestCore,
    testSegmentation,
    normalizeText,
    findDiffPositions,
};
//# sourceMappingURL=cli.core.js.map