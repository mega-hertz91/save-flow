-- Таблица кошельков
CREATE TABLE IF NOT EXISTS wallets (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    balance INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Таблица лога транзакций
CREATE TABLE IF NOT EXISTS transaction_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id INT NOT NULL,
    amount INT NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'deposit' | 'withdraw'
    status VARCHAR(20) NOT NULL, -- 'success' | 'failed'
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Индексы для Highload поиска и фильтрации
CREATE INDEX IF NOT EXISTS idx_logs_wallet ON transaction_logs(wallet_id);
CREATE INDEX IF NOT EXISTS idx_logs_metadata ON transaction_logs USING gin (metadata);
CREATE INDEX IF NOT EXISTS idx_logs_created_at ON transaction_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_logs_status ON transaction_logs(status);

-- Создаем тестовый кошелек на 1000 пользователей с балансом 500000
INSERT INTO wallets (user_id, balance)
SELECT
    i,
    500000
FROM generate_series(1, 1000) AS i
ON CONFLICT (user_id) DO UPDATE SET balance = 500000;

-- 🔥 МАГИЯ СИДОВ: Генерируем 100 000 транзакций в самом ядре Postgres за доли секунды!
INSERT INTO transaction_logs (wallet_id, amount, type, status, metadata, created_at)
SELECT
    1,
    (random() * 1000)::int + 1,
    CASE WHEN random() > 0.5 THEN 'deposit' ELSE 'withdraw' END,
    'success',
    jsonb_build_object('gateway', 'stripe', 'currency', 'USD', 'payload_index', i),
    NOW() - (i || ' seconds')::interval
FROM generate_series(1, 100000) AS i;
