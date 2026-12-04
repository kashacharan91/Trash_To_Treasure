-- Database Schema for Plastic Collection & Reward Ecosystem

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE,
    phone_number VARCHAR(15) UNIQUE,
    password_hash VARCHAR(255),
    google_id VARCHAR(255) UNIQUE,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    profile_image_url TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    role VARCHAR(20) DEFAULT 'user',
    is_verified BOOLEAN DEFAULT FALSE,
    total_points_earned INTEGER DEFAULT 0,
    current_points INTEGER DEFAULT 0,
    total_plastic_kg DECIMAL(10, 2) DEFAULT 0,
    submissions_count INTEGER DEFAULT 0,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Impact Metrics Table
CREATE TABLE IF NOT EXISTS impact_metrics (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    month_year VARCHAR(7), -- YYYY-MM
    total_plastic_kg DECIMAL(10, 2),
    co2_saved_kg DECIMAL(10, 2),
    energy_saved_kwh DECIMAL(10, 2),
    trees_saved DECIMAL(10, 3),
    water_saved_liters DECIMAL(10, 2),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    points_transacted INTEGER,
    transaction_type VARCHAR(20), -- 'credit', 'debit'
    reference_type VARCHAR(50), -- 'collection', 'reward', 'referral'
    description TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Badges
CREATE TABLE IF NOT EXISTS user_badges (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    badge_type VARCHAR(50),
    badge_name VARCHAR(100),
    description TEXT,
    icon_url TEXT,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Auto-approved collection reports are based on self-reported details, not independent verification.
CREATE TABLE IF NOT EXISTS collection_submissions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id),
    plastic_type VARCHAR(20) NOT NULL,
    weight_kg DECIMAL(10, 2) NOT NULL CHECK (weight_kg > 0 AND weight_kg <= 1000),
    city VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'verified', 'rejected')),
    submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP,
    reviewed_by UUID REFERENCES users(id),
    review_notes TEXT
);

CREATE INDEX IF NOT EXISTS collection_submissions_user_status_idx
    ON collection_submissions(user_id, status, submitted_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS user_badges_user_badge_type_idx
    ON user_badges(user_id, badge_type);
