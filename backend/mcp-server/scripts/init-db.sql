-- Lumi AI Companion Database Initialization Script
-- This script creates the core database schema for the Lumi application

-- Create schema
CREATE SCHEMA IF NOT EXISTS lumi_core;

-- Set search path
SET search_path TO lumi_core;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==================== Users Table ====================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ==================== Work Events Table (Lumi Lead) ====================
CREATE TABLE IF NOT EXISTS work_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL, -- 'pr', 'incident', 'meeting', 'deployment'
    payload JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_work_events_user_created ON work_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_work_events_type ON work_events(event_type);
CREATE INDEX IF NOT EXISTS idx_work_events_created ON work_events(created_at DESC);

-- ==================== Care Sessions Table (Lumi Care) ====================
CREATE TABLE IF NOT EXISTS care_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    transcript TEXT,
    emotion_label TEXT,
    summary TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_care_sessions_user_created ON care_sessions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_care_sessions_emotion ON care_sessions(emotion_label);

-- ==================== Mood Daily Table (Lumi Care) ====================
CREATE TABLE IF NOT EXISTS mood_daily (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    mood_label TEXT,
    mood_score INTEGER CHECK (mood_score >= 0 AND mood_score <= 10),
    notes TEXT,
    UNIQUE(user_id, date)
);

CREATE INDEX IF NOT EXISTS idx_mood_daily_user_date ON mood_daily(user_id, date DESC);

-- ==================== Shopping Requests Table (Lumi Shop) ====================
CREATE TABLE IF NOT EXISTS shopping_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    query TEXT NOT NULL,
    persona JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shopping_requests_user_created ON shopping_requests(user_id, created_at DESC);

-- ==================== Shopping Suggestions Table (Lumi Shop) ====================
CREATE TABLE IF NOT EXISTS shopping_suggestions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES shopping_requests(id) ON DELETE CASCADE,
    product_name TEXT NOT NULL,
    product_url TEXT,
    price NUMERIC(10,2),
    currency TEXT DEFAULT 'USD',
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shopping_suggestions_request ON shopping_suggestions(request_id);

-- ==================== Insert Sample Data for Testing ====================

-- Sample user
INSERT INTO users (id, email, name, role) VALUES
    ('00000000-0000-0000-0000-000000000001', 'demo@lumi.ai', 'Demo User', 'Engineering Manager')
ON CONFLICT (email) DO NOTHING;

-- Sample work events
INSERT INTO work_events (user_id, event_type, payload) VALUES
    ('00000000-0000-0000-0000-000000000001', 'pr', '{"title": "Add authentication feature", "status": "merged", "additions": 150, "deletions": 20}'::jsonb),
    ('00000000-0000-0000-0000-000000000001', 'pr', '{"title": "Fix database query performance", "status": "open", "additions": 45, "deletions": 12}'::jsonb),
    ('00000000-0000-0000-0000-000000000001', 'pr', '{"title": "Update documentation", "status": "merged", "additions": 80, "deletions": 5}'::jsonb),
    ('00000000-0000-0000-0000-000000000001', 'incident', '{"title": "Staging server outage", "severity": "high", "duration": "2 hours", "resolved": true}'::jsonb),
    ('00000000-0000-0000-0000-000000000001', 'deployment', '{"title": "v2.1.0 to production", "status": "success", "duration": "15 minutes"}'::jsonb)
ON CONFLICT DO NOTHING;

-- Sample care session
INSERT INTO care_sessions (user_id, transcript, emotion_label, summary) VALUES
    ('00000000-0000-0000-0000-000000000001', 'I feel overwhelmed with work and need to find better balance', 'anxious', 'User expressed feeling overwhelmed. Provided guidance on work-life balance.')
ON CONFLICT DO NOTHING;

-- Sample mood entries
INSERT INTO mood_daily (user_id, date, mood_label, mood_score, notes) VALUES
    ('00000000-0000-0000-0000-000000000001', CURRENT_DATE - INTERVAL '2 days', 'calm', 7, 'Good day'),
    ('00000000-0000-0000-0000-000000000001', CURRENT_DATE - INTERVAL '1 day', 'anxious', 5, 'Stressful work day'),
    ('00000000-0000-0000-0000-000000000001', CURRENT_DATE, 'hopeful', 8, 'Feeling better')
ON CONFLICT (user_id, date) DO NOTHING;

-- Sample shopping request
INSERT INTO shopping_requests (id, user_id, query, persona) VALUES
    ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Gift for my wife, 30, loves books and coffee, budget $80', '{"age": 30, "gender": "female", "interests": ["books", "coffee"], "budget": 80}'::jsonb)
ON CONFLICT DO NOTHING;

-- Sample shopping suggestions
INSERT INTO shopping_suggestions (request_id, product_name, product_url, price, currency, metadata) VALUES
    ('00000000-0000-0000-0000-000000000002', 'Coffee & Book Bundle', 'https://example.com/product1', 75.00, 'USD', '{"category": "gift", "rating": 4.5}'::jsonb),
    ('00000000-0000-0000-0000-000000000002', 'Personalized Mug + Gift Card', 'https://example.com/product2', 70.00, 'USD', '{"category": "gift", "rating": 4.8}'::jsonb)
ON CONFLICT DO NOTHING;

-- ==================== Create Updated At Trigger Function ====================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to users table
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ==================== Grant Permissions (adjust as needed) ====================
-- GRANT ALL PRIVILEGES ON SCHEMA lumi_core TO your_app_user;
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA lumi_core TO your_app_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA lumi_core TO your_app_user;

-- ==================== Verification ====================
SELECT 'Database initialization completed successfully' AS status;

-- Show table counts
SELECT 'users' AS table_name, COUNT(*) AS row_count FROM users
UNION ALL
SELECT 'work_events', COUNT(*) FROM work_events
UNION ALL
SELECT 'care_sessions', COUNT(*) FROM care_sessions
UNION ALL
SELECT 'mood_daily', COUNT(*) FROM mood_daily
UNION ALL
SELECT 'shopping_requests', COUNT(*) FROM shopping_requests
UNION ALL
SELECT 'shopping_suggestions', COUNT(*) FROM shopping_suggestions;
