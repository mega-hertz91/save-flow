import http from "k6/http";
import { check, sleep } from "k6";
import { randomIntBetween } from 'https://jslib.k6.io/k6-utils/1.6.0/index.js'

export const options = {
  scenarios: {
    // 1. Фоновая запись (как и раньше — 50 транзакций в секунду)
    billing_write: {
      executor: 'constant-arrival-rate',
      rate: 50,
      timeUnit: '1s',
      duration: '45s',
      preAllocatedVUs: 20,
      maxVUs: 50,
      exec: 'chargeWallet',
    },
    // 2. Чтение списка транзакций (20 активных пользователей листают историю)
    billing_read: {
      executor: 'constant-vus',
      vus: 20,
      duration: '45s',
      exec: 'readLogs',
    },
  },
};

export function chargeWallet() {
  const res = http.post(
    'http://localhost:3000/api/v1/billing/charge',
    JSON.stringify({ userId: randomIntBetween(1, 1000), amount: 1 }),
    { headers: { 'Content-Type': 'application/json' } }
  );
  check(res, { 'charge ok': (r) => r.status === 200 || r.status === 201 });
}

export function readLogs() {
  // Имитируем виртуальный список, ушедший в середину истории
  const randomOffset = randomIntBetween(10000000, 20000000);
  const res = http.get(`http://localhost:3000/api/v1/logs?limit=20&cursor=${new Date(Date.now() - randomOffset).toISOString()}`);
  check(res, { 'read ok': (r) => r.status === 200 });
  sleep(0.1);
}
