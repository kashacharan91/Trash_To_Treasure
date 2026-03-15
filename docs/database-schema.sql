-- Plastic Collection & Reward Ecosystem Database Schema
-- PostgreSQL Schema

-- Create ENUM types
CREATE TYPE user_role AS ENUM ('user', 'admin', 'recycling_center', 'sponsor');
CREATE TYPE submission_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE plastic_type AS ENUM ('PET', 'HDPE', 'PVC', 'LDPE', 'PP', 'PS', 'MIXED');
CREATE TYPE transaction_type AS ENUM ('earn', 'redeem', 'refund', 'transfer');
CREATE TYPE campaign_status AS ENUM ('active', 'inactive', 'completed');
CREATE TYPE badge_type AS ENUM ('plastic_hero', 'ocean_saver', 'eco_champion', 'weekly_warrior', 'monthly_master', 'century_collector');
CREATE TYPE reward_type AS ENUM ('upi_cash', 'gift_card', 'coupon', 'mobile_recharge', 'charity_donation', 'voucher');

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number VARCHAR(20) UNIQUE,
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255),
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    profile_image_url TEXT,
    role user_role NOT NULL DEFAULT 'user',
    google_id VARCHAR(255) UNIQUE,
    otp VARCHAR(6),
    otp_expires_at TIMESTAMP,
    is_verified BOOLEAN DEFAULT FALSE,
    city VARCHAR(100),
    state VARCHAR(100),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    total_points_earned BIGINT DEFAULT 0,
    current_points BIGINT DEFAULT 0,
    total_plastic_kg DECIMAL(10, 2) DEFAULT 0,
    submissions_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    is_blocked BOOLEAN DEFAULT FALSE,
    block_reason TEXT,
    blocked_at TIMESTAMP,
    last_login_at TIMESTAMP,
    device_token VARCHAR(500),
    preferred_language VARCHAR(10) DEFAULT 'en',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Recycling Centers Table
CREATE TABLE recycling_centers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    center_name VARCHAR(255) NOT NULL,
    center_type VARCHAR(100),
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    phone_number VARCHAR(20),
    email VARCHAR(255),
    manager_name VARCHAR(100),
    operating_hours_open TIME,
    operating_hours_close TIME,
    total_plastic_collected_kg DECIMAL(15, 2) DEFAULT 0,
    daily_capacity_kg DECIMAL(10, 2),
    verification_status VARCHAR(50) DEFAULT 'pending',
    approval_date TIMESTAMP,
    approved_by_admin UUID,
    bank_account_number VARCHAR(50),
    ifsc_code VARCHAR(20),
    upi_id VARCHAR(100),
    documents_url TEXT,
    is_active BOOLEAN DEFAULT FALSE,
    rating DECIMAL(3, 2) DEFAULT 0,
    verification_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Plastic Submissions Table
CREATE TABLE plastic_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    recycling_center_id UUID,
    weight_kg DECIMAL(10, 2) NOT NULL,
    plastic_type plastic_type NOT NULL,
    photo_urls TEXT[] DEFAULT '{}',
    submission_status submission_status DEFAULT 'pending',
    ai_confidence_score DECIMAL(3, 2),
    detected_plastic_types TEXT[],
    fraud_score DECIMAL(3, 2) DEFAULT 0,
    is_flagged_as_fraud BOOLEAN DEFAULT FALSE,
    points_awarded BIGINT DEFAULT 0,
    verified_by_center_id UUID,
    verified_at TIMESTAMP,
    verification_notes TEXT,
    rejection_reason TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (recycling_center_id) REFERENCES recycling_centers(id) ON DELETE SET NULL,
    FOREIGN KEY (verified_by_center_id) REFERENCES recycling_centers(id) ON DELETE SET NULL
);

-- Transactions Table
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    points_transacted BIGINT NOT NULL,
    transaction_type transaction_type NOT NULL,
    reference_id UUID,
    reference_type VARCHAR(50), -- 'submission', 'reward_redemption', 'refund'
    description TEXT,
    balance_before BIGINT,
    balance_after BIGINT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Rewards Table
CREATE TABLE rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reward_type reward_type NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    points_required BIGINT NOT NULL,
    cash_value DECIMAL(10, 2),
    validity_days INTEGER DEFAULT 30,
    daily_redemption_limit INTEGER DEFAULT 100,
    daily_redeemed_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    sponsor_id UUID,
    image_url TEXT,
    terms_and_conditions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sponsor_id) REFERENCES users(id) ON DELETE SET NULL
);

-- User Reward Redemptions Table
CREATE TABLE reward_redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    reward_id UUID NOT NULL,
    points_spent BIGINT NOT NULL,
    cash_amount DECIMAL(10, 2),
    redemption_code VARCHAR(50) UNIQUE,
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'completed', 'expired', 'cancelled'
    upi_transfer_id VARCHAR(100),
    upi_status VARCHAR(50),
    redeemed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (reward_id) REFERENCES rewards(id) ON DELETE CASCADE
);

-- User Badges Table
CREATE TABLE user_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    badge_type badge_type NOT NULL,
    badge_name VARCHAR(100) NOT NULL,
    description TEXT,
    icon_url TEXT,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, badge_type),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Eco-Challenges Table
CREATE TABLE eco_challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    target_kg DECIMAL(10, 2) NOT NULL,
    reward_points BIGINT NOT NULL,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    status campaign_status DEFAULT 'active',
    requirement_description TEXT,
    created_by_admin UUID NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by_admin) REFERENCES users(id) ON DELETE RESTRICT
);

-- User Challenge Participation Table
CREATE TABLE challenge_participations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    challenge_id UUID NOT NULL,
    plastic_kg_collected DECIMAL(10, 2) DEFAULT 0,
    points_earned BIGINT DEFAULT 0,
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, challenge_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (challenge_id) REFERENCES eco_challenges(id) ON DELETE CASCADE
);

-- Campaigns Table
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sponsor_id UUID NOT NULL,
    campaign_name VARCHAR(255) NOT NULL,
    description TEXT,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    status campaign_status DEFAULT 'active',
    budget DECIMAL(15, 2),
    budget_spent DECIMAL(15, 2) DEFAULT 0,
    target_plastic_kg DECIMAL(15, 2),
    actual_plastic_kg DECIMAL(15, 2) DEFAULT 0,
    campaign_image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sponsor_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Impact Metrics Table
CREATE TABLE impact_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    recycling_center_id UUID,
    total_plastic_kg DECIMAL(15, 2) DEFAULT 0,
    co2_saved_kg DECIMAL(15, 2) DEFAULT 0, -- 1kg plastic = 2.5kg CO2 saved estimate
    energy_saved_kwh DECIMAL(15, 2) DEFAULT 0, -- 1kg plastic = 0.1 kwh energy saved estimate
    trees_saved DECIMAL(10, 2) DEFAULT 0, -- 1kg plastic saves ~0.001 trees estimate
    water_saved_liters DECIMAL(15, 2) DEFAULT 0, -- 1kg plastic saves ~2000 liters water
    month_year DATE,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (recycling_center_id) REFERENCES recycling_centers(id) ON DELETE SET NULL
);

-- QR Codes Table (for bins and tracking)
CREATE TABLE qr_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    qr_code_value VARCHAR(500) UNIQUE NOT NULL,
    recycling_center_id UUID NOT NULL,
    bin_location VARCHAR(255),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    is_active BOOLEAN DEFAULT TRUE,
    scans_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recycling_center_id) REFERENCES recycling_centers(id) ON DELETE CASCADE
);

-- QR Code Scans Table
CREATE TABLE qr_code_scans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    qr_code_id UUID NOT NULL,
    user_id UUID,
    submission_id UUID,
    scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    device_info TEXT,
    ip_address VARCHAR(45),
    FOREIGN KEY (qr_code_id) REFERENCES qr_codes(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (submission_id) REFERENCES plastic_submissions(id) ON DELETE SET NULL
);

-- Leaderboard Table (cached for performance)
CREATE TABLE leaderboard_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    rank INTEGER,
    total_points BIGINT,
    total_plastic_kg DECIMAL(15, 2),
    submissions_count INTEGER,
    city VARCHAR(100),
    last_submission_date TIMESTAMP,
    month_year DATE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, month_year),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Device Registration Table (for push notifications)
CREATE TABLE device_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    device_type VARCHAR(50), -- 'ios', 'android', 'web'
    device_token VARCHAR(500) UNIQUE,
    device_name VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    last_activity TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Fraud Reports Table
CREATE TABLE fraud_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL,
    fraud_type VARCHAR(100), -- 'duplicate_image', 'fake_weight', 'duplicate_submission'
    fraud_score DECIMAL(3, 2),
    evidence TEXT,
    reported_by_admin UUID,
    action_taken VARCHAR(100), -- 'rejected', 'blacklisted'
    reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (submission_id) REFERENCES plastic_submissions(id) ON DELETE CASCADE,
    FOREIGN KEY (reported_by_admin) REFERENCES users(id) ON DELETE SET NULL
);

-- Admin Audit Log Table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL,
    action_type VARCHAR(100),
    entity_type VARCHAR(100), -- 'user', 'submission', 'campaign'
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR(45),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- Create Indexes for Performance
CREATE INDEX idx_users_phone ON users(phone_number);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_city ON users(city);
CREATE INDEX idx_users_created_at ON users(created_at);
CREATE INDEX idx_recycling_centers_city ON recycling_centers(city);
CREATE INDEX idx_recycling_centers_status ON recycling_centers(verification_status);
CREATE INDEX idx_recycling_centers_location ON recycling_centers(latitude, longitude);
CREATE INDEX idx_plastic_submissions_user ON plastic_submissions(user_id);
CREATE INDEX idx_plastic_submissions_center ON plastic_submissions(recycling_center_id);
CREATE INDEX idx_plastic_submissions_status ON plastic_submissions(submission_status);
CREATE INDEX idx_plastic_submissions_created_at ON plastic_submissions(created_at);
CREATE INDEX idx_plastic_submissions_fraud ON plastic_submissions(is_flagged_as_fraud);
CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_type ON transactions(transaction_type);
CREATE INDEX idx_transactions_timestamp ON transactions(timestamp);
CREATE INDEX idx_reward_redemptions_user ON reward_redemptions(user_id);
CREATE INDEX idx_reward_redemptions_status ON reward_redemptions(status);
CREATE INDEX idx_user_badges_user ON user_badges(user_id);
CREATE INDEX idx_challenge_participations_user ON challenge_participations(user_id);
CREATE INDEX idx_challenge_participations_challenge ON challenge_participations(challenge_id);
CREATE INDEX idx_qr_code_scans_qr_code ON qr_code_scans(qr_code_id);
CREATE INDEX idx_qr_code_scans_user ON qr_code_scans(user_id);
CREATE INDEX idx_leaderboard_cache_month ON leaderboard_cache(month_year);
CREATE INDEX idx_leaderboard_cache_city ON leaderboard_cache(city);
CREATE INDEX idx_fraud_reports_submission ON fraud_reports(submission_id);
CREATE INDEX idx_audit_logs_admin ON audit_logs(admin_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);

-- Create materialized view for city-wise statistics
CREATE MATERIALIZED VIEW city_statistics AS
SELECT 
    u.city,
    COUNT(DISTINCT u.id) as total_users,
    SUM(u.total_plastic_kg) as total_plastic_kg,
    COUNT(DISTINCT ps.id) as total_submissions,
    ROUND(AVG(u.current_points)::numeric, 2) as avg_user_points,
    COUNT(DISTINCT rc.id) as total_centers
FROM users u
LEFT JOIN plastic_submissions ps ON u.id = ps.user_id
LEFT JOIN recycling_centers rc ON u.city = rc.city
WHERE u.is_active = TRUE AND u.role = 'user'
GROUP BY u.city
ORDER BY total_plastic_kg DESC;

-- Create view for daily analytics
CREATE VIEW daily_analytics AS
SELECT 
    DATE(ps.created_at) as submission_date,
    COUNT(DISTINCT ps.user_id) as unique_users,
    COUNT(ps.id) as total_submissions,
    SUM(ps.weight_kg) as total_plastic_kg,
    AVG(ps.weight_kg) as avg_submission_kg,
    COUNT(CASE WHEN ps.submission_status = 'approved' THEN 1 END) as approved_count
FROM plastic_submissions ps
GROUP BY DATE(ps.created_at)
ORDER BY submission_date DESC;

-- Allow connections
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres;
