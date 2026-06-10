import http from "k6/http";
import { check } from "k6";

export const options = {
  scenarios: {
    billing_test: {
      executor: "constant-arrival-rate", // Держит фиксированный RPS
      rate: 100, // 100 запросов
      timeUnit: "1s", // в секунду
      duration: "1m", // тест идет 1 минуту
      preAllocatedVUs: 50, // сколько потоков выделить сразу
      maxVUs: 100, // до скольких потоков расширяться
    },
  },
};

export default function () {
  // Замените URL и Body на ваши эндпоинты списания баланса
  const url = "http://localhost:3000/api/v1/billing/charge";
  const payload = JSON.stringify({
    userId: 1,
    amount: 1,
  });

  const params = {
    headers: { "Content-Type": "application/json" },
  };

  const res = http.post(url, payload, params);

  // Проверяем, что сервер вернул 200/201, а не упал
  check(res, {
    "status is 200 or 201": (r) => r.status === 200 || r.status === 201,
  });
}
