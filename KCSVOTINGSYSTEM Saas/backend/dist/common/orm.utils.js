"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notDeleted = notDeleted;
exports.active = active;
exports.activeAndNotDeleted = activeAndNotDeleted;
exports.softDelete = softDelete;
exports.expired = expired;
const typeorm_1 = require("typeorm");
function notDeleted(where) {
    return {
        ...where,
        isDeleted: false
    };
}
function active(where) {
    return {
        ...where,
        isActive: true
    };
}
function activeAndNotDeleted(where) {
    return {
        ...where,
        isDeleted: false,
        isActive: true
    };
}
function softDelete(where) {
    return {
        ...where,
        isDeleted: true
    };
}
function expired(dateField) {
    return {
        [dateField]: (0, typeorm_1.LessThanOrEqual)(new Date())
    };
}
//# sourceMappingURL=orm.utils.js.map