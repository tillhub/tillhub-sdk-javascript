import * as dotenv from 'dotenv'
import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { TillhubClient, v2 } from '../../src/tillhub-js'
import { exportJobQuery } from '../../src/shared_interfaces'
dotenv.config()

const user = {
  username: 'test@example.com',
  password: '12345678',
  clientAccount: 'someuuid',
  apiKey: '12345678'
}

if (process.env.SYSTEM_TEST) {
  user.username = process.env.SYSTEM_TEST_USERNAME ?? user.username
  user.password = process.env.SYSTEM_TEST_PASSWORD ?? user.password
  user.clientAccount = process.env.SYSTEM_TEST_CLIENT_ACCOUNT_ID ?? user.clientAccount
  user.apiKey = process.env.SYSTEM_TEST_API_KEY ?? user.apiKey
}

const exportMetaData: exportJobQuery = {
  columnNames: true,
  columns: ['unzerOrderId', 'status'],
  delimiter: 'semicolon',
  documentType: 'OmsOrdersExport',
  enclosure: 'double',
  email: 'email@email.de',
  timezone: 'Europe/Berlin',
  filenamePrefix: 'Prefix--',
  format: 'csv'
}

describe('v2: orders: export', () => {
  const legacyId = '4564'
  const mock = new MockAdapter(axios)
  afterEach(() => {
    mock.reset()
  })

  async function login (): Promise<TillhubClient> {
    if (process.env.SYSTEM_TEST !== 'true') {
      mock.onPost('https://api.tillhub.com/api/v0/users/login').reply(() => {
        return [
          200,
          {
            token: '',
            user: {
              id: '123',
              legacy_id: legacyId
            }
          }
        ]
      })
    }

    const th = new TillhubClient()
    th.init({
      credentials: {
        username: user.username,
        password: user.password
      },
      base: process.env.TILLHUB_BASE
    })
    await th.auth.loginUsername({
      username: user.username,
      password: user.password
    })

    return th
  }

  it('returns the export correlation id', async () => {
    if (process.env.SYSTEM_TEST !== 'true') {
      mock.onGet(new RegExp(`https://api.tillhub.com/api/v2/orders/${legacyId}/export`)).reply(() => {
        return [
          200,
          {
            msg: 'Success',
            results: [{ correlationId: '12345' }]
          }
        ]
      })
    }

    const th = await login()
    const ordersV2 = th.ordersV2()

    expect(ordersV2).toBeInstanceOf(v2.Orders)

    const { data, msg } = await ordersV2.export({ query: { status: 'completed' }, exportMetaData })

    expect(data).toEqual({ correlationId: '12345' })
    expect(msg).toBe('Success')
    expect(mock.history.get[0].url).toContain('exportMetaData')
  })

  it('rejects on status codes that are not 200', async () => {
    if (process.env.SYSTEM_TEST !== 'true') {
      mock.onGet(new RegExp(`https://api.tillhub.com/api/v2/orders/${legacyId}/export`)).reply(() => {
        return [205]
      })
    }

    const th = await login()

    await expect(th.ordersV2().export({ exportMetaData })).rejects.toMatchObject({
      name: 'OrdersExportFetchFailed'
    })
  })
})
