"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IamApiCredentialDeleteFailed = exports.IamApiCredentialRotatedSecretRevokeFailed = exports.IamApiCredentialSecretRotateFailed = exports.IamApiCredentialRenameFailed = exports.IamApiCredentialCreateFailed = exports.IamApiCredentialsFetchFailed = exports.IamApiCredentials = void 0;
var tslib_1 = require("tslib");
var axios_1 = require("axios");
var baseError_1 = require("../errors/baseError");
var uri_helper_1 = require("../uri-helper");
var base_1 = require("../base");
var IamApiCredentials = (function (_super) {
    tslib_1.__extends(IamApiCredentials, _super);
    function IamApiCredentials(options, http) {
        var _a, _b;
        var _this = _super.call(this, http, { endpoint: IamApiCredentials.baseEndpoint, base: (_a = options.base) !== null && _a !== void 0 ? _a : 'https://api.tillhub.com' }) || this;
        _this.options = options;
        _this.http = http;
        _this.endpoint = IamApiCredentials.baseEndpoint;
        _this.options.base = (_b = _this.options.base) !== null && _b !== void 0 ? _b : 'https://api.tillhub.com';
        _this.uriHelper = new uri_helper_1.UriHelper(_this.endpoint, _this.options);
        return _this;
    }
    IamApiCredentials.prototype.getAll = function () {
        var _a;
        return tslib_1.__awaiter(this, void 0, void 0, function () {
            var uri, response, results, error_1;
            return tslib_1.__generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        uri = this.uriHelper.generateBaseUri();
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4, this.http.getClient().get(uri)];
                    case 2:
                        response = _b.sent();
                        if (response.status !== 200)
                            throw new IamApiCredentialsFetchFailed(undefined, { status: response.status });
                        results = response.data.results;
                        return [2, {
                                data: results,
                                metadata: { count: (_a = response.data.count) !== null && _a !== void 0 ? _a : results.length }
                            }];
                    case 3:
                        error_1 = _b.sent();
                        throw toIamApiCredentialsError(error_1, IamApiCredentialsFetchFailed);
                    case 4: return [2];
                }
            });
        });
    };
    IamApiCredentials.prototype.create = function (input) {
        var _a, _b;
        if (input === void 0) { input = {}; }
        return tslib_1.__awaiter(this, void 0, void 0, function () {
            var uri, response, results, credential, error_2;
            return tslib_1.__generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        uri = this.uriHelper.generateBaseUri();
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4, this.http.getClient().post(uri, input)];
                    case 2:
                        response = _c.sent();
                        if (![200, 201].includes(response.status))
                            throw new IamApiCredentialCreateFailed(undefined, { status: response.status });
                        results = Array.isArray((_a = response.data) === null || _a === void 0 ? void 0 : _a.results) ? response.data.results : [];
                        credential = results[0];
                        if (!credential || typeof credential.clientId !== 'string' || !credential.clientId.trim() || !hasClientSecret(credential)) {
                            throw new IamApiCredentialCreateFailed('IAM response did not contain the created API credential and its one-time secret', {
                                status: response.status
                            });
                        }
                        return [2, {
                                data: credential,
                                metadata: { count: (_b = response.data.count) !== null && _b !== void 0 ? _b : results.length }
                            }];
                    case 3:
                        error_2 = _c.sent();
                        throw toIamApiCredentialsError(error_2, IamApiCredentialCreateFailed);
                    case 4: return [2];
                }
            });
        });
    };
    IamApiCredentials.prototype.rename = function (clientId, name) {
        return tslib_1.__awaiter(this, void 0, void 0, function () {
            var uri, response, error_3;
            return tslib_1.__generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        uri = this.uriHelper.generateBaseUri("/" + encodeURIComponent(clientId));
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4, this.http.getClient().patch(uri, { name: name })];
                    case 2:
                        response = _a.sent();
                        if (response.status !== 204)
                            throw new IamApiCredentialRenameFailed(undefined, { status: response.status });
                        return [3, 4];
                    case 3:
                        error_3 = _a.sent();
                        throw toIamApiCredentialsError(error_3, IamApiCredentialRenameFailed);
                    case 4: return [2];
                }
            });
        });
    };
    IamApiCredentials.prototype.rotateSecret = function (clientId) {
        var _a, _b;
        return tslib_1.__awaiter(this, void 0, void 0, function () {
            var uri, response, results, credential, error_4;
            return tslib_1.__generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        uri = this.uriHelper.generateBaseUri("/" + encodeURIComponent(clientId) + "/rotate-secret");
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4, this.http.getClient().post(uri, {})];
                    case 2:
                        response = _c.sent();
                        if (response.status !== 200)
                            throw new IamApiCredentialSecretRotateFailed(undefined, { status: response.status });
                        results = Array.isArray((_a = response.data) === null || _a === void 0 ? void 0 : _a.results) ? response.data.results : [];
                        credential = results[0];
                        if (!hasClientSecret(credential)) {
                            throw new IamApiCredentialSecretRotateFailed('IAM response did not contain the rotated one-time secret', {
                                status: response.status
                            });
                        }
                        return [2, {
                                data: credential,
                                metadata: { count: (_b = response.data.count) !== null && _b !== void 0 ? _b : results.length }
                            }];
                    case 3:
                        error_4 = _c.sent();
                        throw toIamApiCredentialsError(error_4, IamApiCredentialSecretRotateFailed);
                    case 4: return [2];
                }
            });
        });
    };
    IamApiCredentials.prototype.revokeRotatedSecret = function (clientId) {
        return tslib_1.__awaiter(this, void 0, void 0, function () {
            var uri, response, error_5;
            return tslib_1.__generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        uri = this.uriHelper.generateBaseUri("/" + encodeURIComponent(clientId) + "/rotated-secret");
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4, this.http.getClient().delete(uri)];
                    case 2:
                        response = _a.sent();
                        if (response.status !== 204)
                            throw new IamApiCredentialRotatedSecretRevokeFailed(undefined, { status: response.status });
                        return [3, 4];
                    case 3:
                        error_5 = _a.sent();
                        throw toIamApiCredentialsError(error_5, IamApiCredentialRotatedSecretRevokeFailed);
                    case 4: return [2];
                }
            });
        });
    };
    IamApiCredentials.prototype.delete = function (clientId) {
        return tslib_1.__awaiter(this, void 0, void 0, function () {
            var uri, response, error_6;
            return tslib_1.__generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        uri = this.uriHelper.generateBaseUri("/" + encodeURIComponent(clientId));
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4, this.http.getClient().delete(uri)];
                    case 2:
                        response = _a.sent();
                        if (response.status !== 204)
                            throw new IamApiCredentialDeleteFailed(undefined, { status: response.status });
                        return [3, 4];
                    case 3:
                        error_6 = _a.sent();
                        throw toIamApiCredentialsError(error_6, IamApiCredentialDeleteFailed);
                    case 4: return [2];
                }
            });
        });
    };
    IamApiCredentials.baseEndpoint = '/api/v0/iam/api-credentials';
    return IamApiCredentials;
}(base_1.ThBaseHandler));
exports.IamApiCredentials = IamApiCredentials;
function hasClientSecret(credential) {
    return typeof (credential === null || credential === void 0 ? void 0 : credential.clientSecret) === 'string' && credential.clientSecret.trim().length > 0;
}
var IamApiCredentialsError = (function (_super) {
    tslib_1.__extends(IamApiCredentialsError, _super);
    function IamApiCredentialsError(message, properties) {
        var _this = _super.call(this, message, properties) || this;
        if (typeof (properties === null || properties === void 0 ? void 0 : properties.status) === 'number') {
            _this.status = properties.status;
            var authentication = properties['www-authenticate'];
            _this.response = {
                status: properties.status,
                headers: typeof authentication === 'string' ? { 'www-authenticate': authentication } : {}
            };
        }
        return _this;
    }
    return IamApiCredentialsError;
}(baseError_1.BaseError));
function toIamApiCredentialsError(error, ErrorType) {
    var _a;
    if (error instanceof IamApiCredentialsError)
        return error;
    var message = error instanceof Error ? error.message : undefined;
    if (!axios_1.isAxiosError(error) || !error.response)
        return new ErrorType(message);
    var _b = error.response, status = _b.status, data = _b.data, headers = _b.headers;
    var backendMessage = data === null || data === void 0 ? void 0 : data.msg;
    var authentication = (_a = Object.entries(headers !== null && headers !== void 0 ? headers : {}).find(function (_a) {
        var name = _a[0];
        return name.toLowerCase() === 'www-authenticate';
    })) === null || _a === void 0 ? void 0 : _a[1];
    return new ErrorType(typeof backendMessage === 'string' && backendMessage.trim() ? backendMessage : message, tslib_1.__assign({ status: status }, (typeof authentication === 'string' ? { 'www-authenticate': authentication } : {})));
}
var IamApiCredentialsFetchFailed = (function (_super) {
    tslib_1.__extends(IamApiCredentialsFetchFailed, _super);
    function IamApiCredentialsFetchFailed(message, properties) {
        if (message === void 0) { message = 'Could not fetch API credentials'; }
        var _this = _super.call(this, message, properties) || this;
        _this.message = message;
        _this.name = 'IamApiCredentialsFetchFailed';
        Object.setPrototypeOf(_this, IamApiCredentialsFetchFailed.prototype);
        return _this;
    }
    return IamApiCredentialsFetchFailed;
}(IamApiCredentialsError));
exports.IamApiCredentialsFetchFailed = IamApiCredentialsFetchFailed;
var IamApiCredentialCreateFailed = (function (_super) {
    tslib_1.__extends(IamApiCredentialCreateFailed, _super);
    function IamApiCredentialCreateFailed(message, properties) {
        if (message === void 0) { message = 'Could not create API credential'; }
        var _this = _super.call(this, message, properties) || this;
        _this.message = message;
        _this.name = 'IamApiCredentialCreateFailed';
        Object.setPrototypeOf(_this, IamApiCredentialCreateFailed.prototype);
        return _this;
    }
    return IamApiCredentialCreateFailed;
}(IamApiCredentialsError));
exports.IamApiCredentialCreateFailed = IamApiCredentialCreateFailed;
var IamApiCredentialRenameFailed = (function (_super) {
    tslib_1.__extends(IamApiCredentialRenameFailed, _super);
    function IamApiCredentialRenameFailed(message, properties) {
        if (message === void 0) { message = 'Could not rename API credential'; }
        var _this = _super.call(this, message, properties) || this;
        _this.message = message;
        _this.name = 'IamApiCredentialRenameFailed';
        Object.setPrototypeOf(_this, IamApiCredentialRenameFailed.prototype);
        return _this;
    }
    return IamApiCredentialRenameFailed;
}(IamApiCredentialsError));
exports.IamApiCredentialRenameFailed = IamApiCredentialRenameFailed;
var IamApiCredentialSecretRotateFailed = (function (_super) {
    tslib_1.__extends(IamApiCredentialSecretRotateFailed, _super);
    function IamApiCredentialSecretRotateFailed(message, properties) {
        if (message === void 0) { message = 'Could not rotate API credential secret'; }
        var _this = _super.call(this, message, properties) || this;
        _this.message = message;
        _this.name = 'IamApiCredentialSecretRotateFailed';
        Object.setPrototypeOf(_this, IamApiCredentialSecretRotateFailed.prototype);
        return _this;
    }
    return IamApiCredentialSecretRotateFailed;
}(IamApiCredentialsError));
exports.IamApiCredentialSecretRotateFailed = IamApiCredentialSecretRotateFailed;
var IamApiCredentialRotatedSecretRevokeFailed = (function (_super) {
    tslib_1.__extends(IamApiCredentialRotatedSecretRevokeFailed, _super);
    function IamApiCredentialRotatedSecretRevokeFailed(message, properties) {
        if (message === void 0) { message = 'Could not revoke rotated API credential secret'; }
        var _this = _super.call(this, message, properties) || this;
        _this.message = message;
        _this.name = 'IamApiCredentialRotatedSecretRevokeFailed';
        Object.setPrototypeOf(_this, IamApiCredentialRotatedSecretRevokeFailed.prototype);
        return _this;
    }
    return IamApiCredentialRotatedSecretRevokeFailed;
}(IamApiCredentialsError));
exports.IamApiCredentialRotatedSecretRevokeFailed = IamApiCredentialRotatedSecretRevokeFailed;
var IamApiCredentialDeleteFailed = (function (_super) {
    tslib_1.__extends(IamApiCredentialDeleteFailed, _super);
    function IamApiCredentialDeleteFailed(message, properties) {
        if (message === void 0) { message = 'Could not delete API credential'; }
        var _this = _super.call(this, message, properties) || this;
        _this.message = message;
        _this.name = 'IamApiCredentialDeleteFailed';
        Object.setPrototypeOf(_this, IamApiCredentialDeleteFailed.prototype);
        return _this;
    }
    return IamApiCredentialDeleteFailed;
}(IamApiCredentialsError));
exports.IamApiCredentialDeleteFailed = IamApiCredentialDeleteFailed;
//# sourceMappingURL=iam_api_credentials.js.map