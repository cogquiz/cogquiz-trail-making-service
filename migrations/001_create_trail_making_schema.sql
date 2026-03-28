-- Trail Making Service Database Schema
-- Migration: 001_create_trail_making_schema.sql
-- Run this against the DigitalOcean PostgreSQL database

-- Create the trail_making schema
CREATE SCHEMA IF NOT EXISTS trail_making;

-- Sessions table: Tracks each test session
CREATE TABLE trail_making.sessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID,
    part            VARCHAR(1) DEFAULT NULL,  -- 'A' or 'B'
    is_completed    BOOLEAN DEFAULT FALSE,
    metadata        JSONB DEFAULT '{}',
    started_at      TIMESTAMPTZ DEFAULT NOW(),
    completed_at    TIMESTAMPTZ DEFAULT NULL
);

-- Trials table: Individual circle taps within a session
CREATE TABLE trail_making.trials (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id      UUID REFERENCES trail_making.sessions(id) ON DELETE CASCADE,
    trial_index     INT NOT NULL,
    target_label    VARCHAR(10),
    user_response   VARCHAR(50),
    reaction_ms     INT,
    is_correct      BOOLEAN DEFAULT NULL,
    is_error        BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Results table: Final scored results for each session
CREATE TABLE trail_making.results (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id          UUID REFERENCES trail_making.sessions(id) ON DELETE CASCADE,
    user_id             UUID,
    score               INT NOT NULL,
    percentile          INT DEFAULT NULL,
    completion_time_ms   INT NOT NULL,
    error_count         INT DEFAULT 0,
    accuracy_pct        DECIMAL(5,2) DEFAULT NULL,
    avg_reaction_ms     INT DEFAULT NULL,
    interpretation       TEXT DEFAULT NULL,
    recommendations     JSONB DEFAULT NULL,
    part                VARCHAR(1) DEFAULT 'A',
    completed_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_trails_sessions_user_id ON trail_making.sessions(user_id);
CREATE INDEX idx_trails_sessions_completed ON trail_making.sessions(is_completed);
CREATE INDEX idx_trails_trials_session_id ON trail_making.trials(session_id);
CREATE INDEX idx_trails_results_user_id ON trail_making.results(user_id);
CREATE INDEX idx_trails_results_session_id ON trail_making.results(session_id);

-- Grant permissions (adjust role as needed)
-- GRANT USAGE ON SCHEMA trail_making TO cogquiz_app;
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA trail_making TO cogquiz_app;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA trail_making TO cogquiz_app;
