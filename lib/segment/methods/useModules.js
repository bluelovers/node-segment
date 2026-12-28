"use strict";
/**
 * 模組載入模組
 *
 * 提供分詞模組的載入與註冊功能。
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports._isIgnoreModules = _isIgnoreModules;
exports._warnIgnoreModules = _warnIgnoreModules;
exports.useModules = useModules;
/**
 * 檢查模組是否應被忽略
 *
 * 判斷模組是否在停用列表中。
 *
 * @template T - 分詞器類型
 * @param {T} me - 分詞器實例
 * @param {ISubOptimizer | ISubTokenizer | any} mod - 模組實例
 * @param {...any} argv - 其他參數
 * @returns {boolean} 是否應忽略
 */
function _isIgnoreModules(me, mod, ...argv) {
    var _a, _b;
    return ((_b = (_a = me.options) === null || _a === void 0 ? void 0 : _a.disableModules) === null || _b === void 0 ? void 0 : _b.includes(mod));
}
/**
 * 輸出模組忽略警告
 *
 * 當嘗試載入已停用的模組時輸出警告訊息。
 *
 * @param {any} mod - 被忽略的模組
 */
function _warnIgnoreModules(mod) {
    console.warn(`can't use this mod, because it got disable: ${mod}`);
}
/**
 * 載入模組
 *
 * 初始化並註冊分詞模組到分詞器中。
 *
 * @template T - 分詞器類型
 * @param {T} me - 分詞器實例
 * @param {ISubOptimizer | ISubTokenizer | any} mod - 模組實例
 * @param {...any} argv - 其他參數
 * @returns {T} 分詞器實例
 * @throws {TypeError} 當模組類型無效時拋出錯誤
 */
function useModules(me, mod, ...argv) {
    /** 檢查是否應忽略此模組 */
    if (_isIgnoreModules(me, mod, ...argv)) {
        _warnIgnoreModules(mod);
    }
    else {
        /** 初始化並註冊模組 */
        let c = mod.init(me, ...argv);
        if (typeof c !== 'undefined') {
            mod = c;
        }
        /** 驗證模組類型 */
        if (!['tokenizer', 'optimizer'].includes(mod.type)) {
            throw new TypeError(`not a valid module, ${mod}`);
        }
        /** 將模組加入對應列表 */
        // @ts-ignore
        me.modules[mod.type].push(mod);
    }
    return me;
}
//# sourceMappingURL=useModules.js.map