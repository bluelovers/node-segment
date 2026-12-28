"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useDefault = useDefault;
const mods_1 = require("./mods");
const dict_1 = require("./dict");
/**
 * 以預設設定初始化分詞器：載入預設分詞模組與字典
 */
function useDefault(segment, options = {}) {
    /** 识别模块 */
    !options.nomod && (0, mods_1.useDefaultMods)(segment, options);
    /** 字典文件 */
    !options.nodict && (0, dict_1.useDefaultDicts)(segment, options);
    return segment;
}
//# sourceMappingURL=index.js.map