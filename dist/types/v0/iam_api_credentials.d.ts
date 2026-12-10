import { Client } from '../client';
import { BaseError } from '../errors/baseError';
import { UriHelper } from '../uri-helper';
import { ThBaseHandler } from '../base';
export interface IamApiCredentialsOptions {
    user?: string;
    base?: string;
}
export interface IamApiCredential {
    clientId: string;
    name?: string | null;
    createdAt: string | null;
    createdBy: string | null;
    secretExpiresAt: string | null;
    rotatedSecretExpiresAt: string | null;
    lastUsedAt: string | null;
}
export interface CreateIamApiCredentialInput {
    name?: string;
}
export interface CreatedIamApiCredential {
    clientId: string;
    clientSecret: string;
    createdAt: string | null;
    secretExpiresAt: string | null;
}
export interface RotatedIamApiCredentialSecret {
    clientSecret: string;
    secretExpiresAt: string | null;
    rotatedSecretExpiresAt: string | null;
}
export interface IamApiCredentialsResponse {
    data: IamApiCredential[];
    metadata: Record<string, unknown>;
}
export interface CreatedIamApiCredentialResponse {
    data: CreatedIamApiCredential;
    metadata: Record<string, unknown>;
}
export interface RotatedIamApiCredentialSecretResponse {
    data: RotatedIamApiCredentialSecret;
    metadata: Record<string, unknown>;
}
export declare class IamApiCredentials extends ThBaseHandler {
    static baseEndpoint: string;
    endpoint: string;
    http: Client;
    options: IamApiCredentialsOptions;
    uriHelper: UriHelper;
    constructor(options: IamApiCredentialsOptions, http: Client);
    getAll(): Promise<IamApiCredentialsResponse>;
    create(input?: CreateIamApiCredentialInput): Promise<CreatedIamApiCredentialResponse>;
    rename(clientId: string, name: string): Promise<void>;
    rotateSecret(clientId: string): Promise<RotatedIamApiCredentialSecretResponse>;
    revokeRotatedSecret(clientId: string): Promise<void>;
    delete(clientId: string): Promise<void>;
}
declare class IamApiCredentialsError extends BaseError {
    status?: number;
    response?: {
        status: number;
        headers: Record<string, string>;
    };
    constructor(message: string, properties?: Record<string, unknown>);
}
export declare class IamApiCredentialsFetchFailed extends IamApiCredentialsError {
    message: string;
    name: string;
    constructor(message?: string, properties?: Record<string, unknown>);
}
export declare class IamApiCredentialCreateFailed extends IamApiCredentialsError {
    message: string;
    name: string;
    constructor(message?: string, properties?: Record<string, unknown>);
}
export declare class IamApiCredentialRenameFailed extends IamApiCredentialsError {
    message: string;
    name: string;
    constructor(message?: string, properties?: Record<string, unknown>);
}
export declare class IamApiCredentialSecretRotateFailed extends IamApiCredentialsError {
    message: string;
    name: string;
    constructor(message?: string, properties?: Record<string, unknown>);
}
export declare class IamApiCredentialRotatedSecretRevokeFailed extends IamApiCredentialsError {
    message: string;
    name: string;
    constructor(message?: string, properties?: Record<string, unknown>);
}
export declare class IamApiCredentialDeleteFailed extends IamApiCredentialsError {
    message: string;
    name: string;
    constructor(message?: string, properties?: Record<string, unknown>);
}
export {};
