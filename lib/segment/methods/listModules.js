"use strict";
/**
 * 模組列表處理模組
 *
 * 根據選項將模組分類為啟用與停用兩組。
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.listModules = listModules;
/**
 * 列出啟用與停用的模組
 *
 * 根據 disableModules 選項將已載入的模組分類為啟用與停用兩組。
 *
 * @param {Segment["modules"]} modules - 模組集合
 * @param {IOptionsDoSegment} options - 分詞選項
 * @returns {Object} 包含 enable 和 disable 屬性的物件
 *
 * @example
 * ```typescript
 * const result = listModules(segment.modules, {
 *   disableModules: ['DatetimeOptimizer']
 * });
 *
 * console.log(result.enable.tokenizer);  // 啟用的分詞模組
 * console.log(result.disable.optimizer); // 停用的優化模組
 * ```
 */
function listModules(modules, options) {
    /** 初始化結果結構 */
    let ret = {
        enable: {
            tokenizer: [],
            optimizer: [],
        },
        disable: {
            tokenizer: [],
            optimizer: [],
        },
    };
    /** 若有停用模組設定 */
    if (options === null || options === void 0 ? void 0 : options.disableModules) {
        /** 處理分詞模組 */
        modules.tokenizer
            .forEach(function (mod) {
            let bool;
            /** 檢查模組名稱是否在停用列表中 */
            if (mod.name) {
                if (options.disableModules.includes(mod.name)) {
                    bool = true;
                }
            }
            else {
                if (options.disableModules.includes(mod)) {
                    bool = true;
                }
            }
            /** 根據狀態加入對應列表 */
            ret[bool ? 'disable' : 'enable'].tokenizer.push(mod);
        });
        /** 處理優化模組 */
        modules.optimizer
            .forEach(function (mod) {
            let bool;
            /** 檢查模組名稱是否在停用列表中 */
            if (mod.name) {
                if (options.disableModules.includes(mod.name)) {
                    bool = true;
                }
            }
            else {
                if (options.disableModules.includes(mod)) {
                    bool = true;
                }
            }
            /** 根據狀態加入對應列表 */
            ret[bool ? 'disable' : 'enable'].optimizer.push(mod);
        });
    }
    else {
        /** 無停用設定時，所有模組皆為啟用 */
        ret.enable.tokenizer = modules.tokenizer.slice();
        ret.enable.optimizer = modules.optimizer.slice();
    }
    return ret;
}
//# sourceMappingURL=listModules.js.map