import { sleep, check, group, fail } from 'k6';
import http from 'k6/http'
import jsonpath from 'https://jslib.k6.io/jsonpath/1.0.2/index.js'

export const options = {
  cloud: {
    distribution: { 'amazon:us:ashburn': { loadZone: 'amazon:us:ashburn', percent: 100 } },
    apm: [],
  },
  thresholds: {},
  scenarios: {
    Imported_HAR: {
      executor: 'ramping-vus',
      gracefulStop: '30s',
      stages: [
        { target: 5, duration: '30s' },
        { target: 15, duration: '1m' },
        { target: 10, duration: '30s' },
        { target: 0, duration: '30s' },
      ],
      gracefulRampDown: '30s',
      exec: 'imported_HAR',
    },
  },
}

export function imported_HAR() {
  let response

  const vars = {}

  // login
  response = http.put(
    'https://pizza-service.chloesneddon.com/api/auth',
    '{"email":"a@jwt.com","password":"admin"}',
    {
      headers: {
        'sec-ch-ua-platform': '"macOS"',
        'sec-ch-ua': '"Not-A.Brand";v="99", "Google Chrome";v="157", "Chromium";v="157"',
        'Content-Type': 'application/json',
        'sec-ch-ua-mobile': '?0',
      },
    }
  )
  if (!check(response, { 'status equals 200': (response) => response.status.toString() === '200' })) {
    console.log(response.body);
    fail('Login was *not* 200');
  }

  vars['token'] = jsonpath.query(response.json(), '$.token')[0]

  sleep(17.1)

  // get menu
  response = http.get('https://pizza-service.chloesneddon.com/api/order/menu', {
    headers: {
      'sec-ch-ua-platform': '"macOS"',
      Authorization: `Bearer ${vars['token']}`,
      'sec-ch-ua': '"Not-A.Brand";v="99", "Google Chrome";v="157", "Chromium";v="157"',
      'Content-Type': 'application/json',
      'sec-ch-ua-mobile': '?0',
    },
  })

  // get franchises
  response = http.get(
    'https://pizza-service.chloesneddon.com/api/franchise?page=0&limit=20&name=*',
    {
      headers: {
        'sec-ch-ua-platform': '"macOS"',
        Authorization: `Bearer ${vars['token']}`,
        'sec-ch-ua': '"Not-A.Brand";v="99", "Google Chrome";v="157", "Chromium";v="157"',
        'Content-Type': 'application/json',
        'sec-ch-ua-mobile': '?0',
      },
    }
  )
  sleep(5.7)

  // get user
  response = http.get('https://pizza-service.chloesneddon.com/api/user/me', {
    headers: {
      'sec-ch-ua-platform': '"macOS"',
      Authorization: `Bearer ${vars['token']}`,
      'sec-ch-ua': '"Not-A.Brand";v="99", "Google Chrome";v="157", "Chromium";v="157"',
      'Content-Type': 'application/json',
      'sec-ch-ua-mobile': '?0',
    },
  })
  sleep(1.3)

  // order pizza
  response = http.post(
    'https://pizza-service.chloesneddon.com/api/order',
    '{"items":[{"menuId":1,"description":"Veggie","price":0.0038}],"storeId":"1","franchiseId":1}',
    {
      headers: {
        'sec-ch-ua-platform': '"macOS"',
        Authorization: `Bearer ${vars['token']}`,
        'sec-ch-ua': '"Not-A.Brand";v="99", "Google Chrome";v="157", "Chromium";v="157"',
        'Content-Type': 'application/json',
        'sec-ch-ua-mobile': '?0',
      },
    }
  )
  if (!check(response, { 'status equals 200': (response) => response.status.toString() === '200' })) {
    console.log(response.body);
    fail('Purchase was *not* 200');
  }

  vars['pizzaJwt'] = jsonpath.query(response.json(), '$.jwt')[0]

  sleep(2)

  // verify pizza
  response = http.post(
    'https://pizza-factory.cs329.click/api/order/verify',
    JSON.stringify({ jwt: vars['pizzaJwt'] }),
    {
      headers: {
        'sec-ch-ua-platform': '"macOS"',
        Authorization: `Bearer ${vars['token']}`,
        'sec-ch-ua': '"Not-A.Brand";v="99", "Google Chrome";v="157", "Chromium";v="157"',
        'Content-Type': 'application/json',
        'sec-ch-ua-mobile': '?0',
      },
    }
  )
}
