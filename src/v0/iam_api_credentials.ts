import { isAxiosError } from 'axios'
import { Client } from '../client'
import { BaseError } from '../errors/baseError'
import { UriHelper } from '../uri-helper'
import { ThBaseHandler } from '../base'

export interface IamApiCredentialsOptions {
  user?: string
  base?: string
}

export interface IamApiCredential {
  clientId: string
  name?: string | null
  createdAt: string | null
  createdBy: string | null
  secretExpiresAt: string | null
  rotatedSecretExpiresAt: string | null
  lastUsedAt: string | null
}

export interface CreateIamApiCredentialInput {
  name?: string
}

export interface CreatedIamApiCredential {
  clientId: string
  clientSecret: string
  createdAt: string | null
  secretExpiresAt: string | null
}

export interface RotatedIamApiCredentialSecret {
  clientSecret: string
  secretExpiresAt: string | null
  rotatedSecretExpiresAt: string | null
}

export interface IamApiCredentialsResponse {
  data: IamApiCredential[]
  metadata: Record<string, unknown>
}

export interface CreatedIamApiCredentialResponse {
  data: CreatedIamApiCredential
  metadata: Record<string, unknown>
}

export interface RotatedIamApiCredentialSecretResponse {
  data: RotatedIamApiCredentialSecret
  metadata: Record<string, unknown>
}

export class IamApiCredentials extends ThBaseHandler {
  public static baseEndpoint = '/api/v0/iam/api-credentials'
  endpoint: string
  http: Client
  public options: IamApiCredentialsOptions
  public uriHelper: UriHelper

  constructor (options: IamApiCredentialsOptions, http: Client) {
    super(http, { endpoint: IamApiCredentials.baseEndpoint, base: options.base ?? 'https://api.tillhub.com' })
    this.options = options
    this.http = http
    this.endpoint = IamApiCredentials.baseEndpoint
    this.options.base = this.options.base ?? 'https://api.tillhub.com'
    this.uriHelper = new UriHelper(this.endpoint, this.options)
  }

  async getAll (): Promise<IamApiCredentialsResponse> {
    const uri = this.uriHelper.generateBaseUri()

    try {
      const response = await this.http.getClient().get(uri)
      if (response.status !== 200) throw new IamApiCredentialsFetchFailed(undefined, { status: response.status })

      const results = response.data.results as IamApiCredential[]
      return {
        data: results,
        metadata: { count: response.data.count ?? results.length }
      }
    } catch (error: unknown) {
      throw toIamApiCredentialsError(error, IamApiCredentialsFetchFailed)
    }
  }

  async create (input: CreateIamApiCredentialInput = {}): Promise<CreatedIamApiCredentialResponse> {
    const uri = this.uriHelper.generateBaseUri()

    try {
      const response = await this.http.getClient().post(uri, input)
      if (![200, 201].includes(response.status)) throw new IamApiCredentialCreateFailed(undefined, { status: response.status })

      const results = Array.isArray(response.data?.results) ? response.data.results as CreatedIamApiCredential[] : []
      const credential = results[0]
      if (!credential || typeof credential.clientId !== 'string' || !credential.clientId.trim() || !hasClientSecret(credential)) {
        throw new IamApiCredentialCreateFailed('IAM response did not contain the created API credential and its one-time secret', {
          status: response.status
        })
      }

      return {
        data: credential,
        metadata: { count: response.data.count ?? results.length }
      }
    } catch (error: unknown) {
      throw toIamApiCredentialsError(error, IamApiCredentialCreateFailed)
    }
  }

  async rename (clientId: string, name: string): Promise<void> {
    const uri = this.uriHelper.generateBaseUri(`/${encodeURIComponent(clientId)}`)

    try {
      const response = await this.http.getClient().patch(uri, { name })
      if (response.status !== 204) throw new IamApiCredentialRenameFailed(undefined, { status: response.status })
    } catch (error: unknown) {
      throw toIamApiCredentialsError(error, IamApiCredentialRenameFailed)
    }
  }

  async rotateSecret (clientId: string): Promise<RotatedIamApiCredentialSecretResponse> {
    const uri = this.uriHelper.generateBaseUri(`/${encodeURIComponent(clientId)}/rotate-secret`)

    try {
      const response = await this.http.getClient().post(uri, {})
      if (response.status !== 200) throw new IamApiCredentialSecretRotateFailed(undefined, { status: response.status })

      const results = Array.isArray(response.data?.results) ? response.data.results as RotatedIamApiCredentialSecret[] : []
      const credential = results[0]
      if (!hasClientSecret(credential)) {
        throw new IamApiCredentialSecretRotateFailed('IAM response did not contain the rotated one-time secret', {
          status: response.status
        })
      }

      return {
        data: credential,
        metadata: { count: response.data.count ?? results.length }
      }
    } catch (error: unknown) {
      throw toIamApiCredentialsError(error, IamApiCredentialSecretRotateFailed)
    }
  }

  async revokeRotatedSecret (clientId: string): Promise<void> {
    const uri = this.uriHelper.generateBaseUri(`/${encodeURIComponent(clientId)}/rotated-secret`)

    try {
      const response = await this.http.getClient().delete(uri)
      if (response.status !== 204) throw new IamApiCredentialRotatedSecretRevokeFailed(undefined, { status: response.status })
    } catch (error: unknown) {
      throw toIamApiCredentialsError(error, IamApiCredentialRotatedSecretRevokeFailed)
    }
  }

  async delete (clientId: string): Promise<void> {
    const uri = this.uriHelper.generateBaseUri(`/${encodeURIComponent(clientId)}`)

    try {
      const response = await this.http.getClient().delete(uri)
      if (response.status !== 204) throw new IamApiCredentialDeleteFailed(undefined, { status: response.status })
    } catch (error: unknown) {
      throw toIamApiCredentialsError(error, IamApiCredentialDeleteFailed)
    }
  }
}

function hasClientSecret<T extends { clientSecret: string }> (credential: T | undefined): credential is T {
  return typeof credential?.clientSecret === 'string' && credential.clientSecret.trim().length > 0
}

class IamApiCredentialsError extends BaseError {
  public status?: number
  public response?: { status: number, headers: Record<string, string> }

  constructor (message: string, properties?: Record<string, unknown>) {
    super(message, properties)
    if (typeof properties?.status === 'number') {
      this.status = properties.status
      const authentication = properties['www-authenticate']
      this.response = {
        status: properties.status,
        headers: typeof authentication === 'string' ? { 'www-authenticate': authentication } : {}
      }
    }
  }
}

function toIamApiCredentialsError (
  error: unknown,
  ErrorType: new (message?: string, properties?: Record<string, unknown>) => IamApiCredentialsError
): IamApiCredentialsError {
  if (error instanceof IamApiCredentialsError) return error

  const message = error instanceof Error ? error.message : undefined
  if (!isAxiosError<{ msg?: unknown }>(error) || !error.response) return new ErrorType(message)

  const { status, data, headers } = error.response
  const backendMessage = data?.msg
  const authentication = Object.entries(headers ?? {}).find(([name]) => name.toLowerCase() === 'www-authenticate')?.[1]
  return new ErrorType(typeof backendMessage === 'string' && backendMessage.trim() ? backendMessage : message, {
    status,
    ...(typeof authentication === 'string' ? { 'www-authenticate': authentication } : {})
  })
}

export class IamApiCredentialsFetchFailed extends IamApiCredentialsError {
  public name = 'IamApiCredentialsFetchFailed'
  constructor (public message: string = 'Could not fetch API credentials', properties?: Record<string, unknown>) {
    super(message, properties)
    Object.setPrototypeOf(this, IamApiCredentialsFetchFailed.prototype)
  }
}

export class IamApiCredentialCreateFailed extends IamApiCredentialsError {
  public name = 'IamApiCredentialCreateFailed'
  constructor (public message: string = 'Could not create API credential', properties?: Record<string, unknown>) {
    super(message, properties)
    Object.setPrototypeOf(this, IamApiCredentialCreateFailed.prototype)
  }
}

export class IamApiCredentialRenameFailed extends IamApiCredentialsError {
  public name = 'IamApiCredentialRenameFailed'
  constructor (public message: string = 'Could not rename API credential', properties?: Record<string, unknown>) {
    super(message, properties)
    Object.setPrototypeOf(this, IamApiCredentialRenameFailed.prototype)
  }
}

export class IamApiCredentialSecretRotateFailed extends IamApiCredentialsError {
  public name = 'IamApiCredentialSecretRotateFailed'
  constructor (public message: string = 'Could not rotate API credential secret', properties?: Record<string, unknown>) {
    super(message, properties)
    Object.setPrototypeOf(this, IamApiCredentialSecretRotateFailed.prototype)
  }
}

export class IamApiCredentialRotatedSecretRevokeFailed extends IamApiCredentialsError {
  public name = 'IamApiCredentialRotatedSecretRevokeFailed'
  constructor (public message: string = 'Could not revoke rotated API credential secret', properties?: Record<string, unknown>) {
    super(message, properties)
    Object.setPrototypeOf(this, IamApiCredentialRotatedSecretRevokeFailed.prototype)
  }
}

export class IamApiCredentialDeleteFailed extends IamApiCredentialsError {
  public name = 'IamApiCredentialDeleteFailed'
  constructor (public message: string = 'Could not delete API credential', properties?: Record<string, unknown>) {
    super(message, properties)
    Object.setPrototypeOf(this, IamApiCredentialDeleteFailed.prototype)
  }
}
