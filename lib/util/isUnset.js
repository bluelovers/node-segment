"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isUnset = isUnset;
exports.isSet = isSet;
/** 判斷值是否為 null 或 undefined */
function isUnset(val) {
    return typeof val === 'undefined' || val === null;
}
/** 判斷值不是 null 且不是 undefined */
function isSet(val) {
    return typeof val !== 'undefined' && val !== null;
}
exports.default = isUnset;
//# sourceMappingURL=isUnset.js.map