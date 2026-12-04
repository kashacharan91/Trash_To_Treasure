const logger = require('./logger');

class MockClient {
  constructor(db) {
    this.db = db;
  }

  async query(text, params = []) {
    logger.info(`Mock DB Query: ${text} | Params: ${JSON.stringify(params)}`);
    
    const lowerText = text.toLowerCase().trim();

    // Mock Users table
    if (!this.db.users) this.db.users = [];

    if (lowerText.startsWith('select id from users where email = $1 or phone_number = $2')) {
      const user = this.db.users.find(u => u.email === params[0] || u.phone_number === params[1]);
      return { rows: user ? [user] : [] };
    }

    if (lowerText.startsWith('select * from users where email = $1 or phone_number = $2')) {
      const user = this.db.users.find(u => u.email === params[0] || u.phone_number === params[1]);
      return { rows: user ? [user] : [] };
    }

    if (lowerText.startsWith('insert into users')) {
      let user;
      if (params.length === 8) {
        // Google OAuth Insert Mapping
        user = {
          id: params[0],
          google_id: params[1],
          email: params[2],
          first_name: params[3],
          last_name: params[4],
          profile_image_url: params[5],
          role: params[6],
          is_verified: params[7],
          current_points: 0,
          total_points_earned: 0,
          total_plastic_kg: 0
        };
      } else {
        // Regular Signup Mapping
        user = {
          id: params[0],
          email: params[1],
          phone_number: params[2],
          password_hash: params[3],
          first_name: params[4],
          last_name: params[5],
          city: params[6],
          latitude: params[7],
          longitude: params[8],
          role: params[9],
          is_verified: params[10],
          current_points: 0,
          total_points_earned: 0,
          total_plastic_kg: 0
        };
      }
      this.db.users.push(user);
      return { rows: [user] };
    }

    // Remove tabs and excessive spaces to make matching easier
    const normalizedText = lowerText.replace(/\s+/g, ' ');

    if (normalizedText.includes('update users set current_points = current_points + $1')) {
      // In the old query, id was params[1]. In the new one, it's params[2]. Support both.
      const userId = params.length > 2 ? params[2] : params[1];
      const weight = params.length > 2 ? params[1] : 0;
      
      let user = this.db.users.find(u => u.id === userId);
      if (!user) {
        // Auto-create user if missing (for dev resilience)
        user = { id: userId, current_points: 0, total_points_earned: 0, first_name: 'Eco', last_name: 'Warrior', total_plastic_kg: 0, submissions_count: 0 };
        this.db.users.push(user);
      }
      user.current_points = (user.current_points || 0) + params[0];
      user.total_points_earned = (user.total_points_earned || 0) + params[0];
      
      if (weight > 0) {
        user.total_plastic_kg = (parseFloat(user.total_plastic_kg) || 0) + parseFloat(weight);
        user.submissions_count = (user.submissions_count || 0) + 1;
      }
      return { rows: [user] };
    }

    if (normalizedText.includes('update users set first_name = coalesce($1, first_name)')) {
      const userId = params[6];
      let user = this.db.users.find(u => u.id === userId);
      if (user) {
        if (params[0]) user.first_name = params[0];
        if (params[1]) user.last_name = params[1];
        if (params[2]) user.city = params[2];
        if (params[3]) user.state = params[3];
      }
      return { rows: user ? [user] : [] };
    }

    if (normalizedText.startsWith('insert into transactions')) {
      const transaction = {
        id: 'tx_' + Date.now(),
        user_id: params[0],
        points_transacted: params[1],
        transaction_type: params[2],
        reference_type: params[3],
        description: params[4],
        timestamp: new Date()
      };
      this.db.transactions.unshift(transaction);
      return { rows: [transaction] };
    }

    if (normalizedText.includes('on conflict (user_id) do update set total_plastic_kg')) {
      let metric = this.db.impact_metrics.find(m => m.user_id === params[0]);
      if (!metric) {
        metric = {
          user_id: params[0],
          total_plastic_kg: 0,
          co2_saved_kg: 0,
          energy_saved_kwh: 0,
          trees_saved: 0,
          water_saved_liters: 0
        };
        this.db.impact_metrics.push(metric);
      }
      metric.total_plastic_kg = (parseFloat(metric.total_plastic_kg) || 0) + parseFloat(params[1]);
      metric.co2_saved_kg = (parseFloat(metric.co2_saved_kg) || 0) + parseFloat(params[2]);
      metric.energy_saved_kwh = (parseFloat(metric.energy_saved_kwh) || 0) + parseFloat(params[3]);
      metric.trees_saved = (parseFloat(metric.trees_saved) || 0) + parseFloat(params[4]);
      metric.water_saved_liters = (parseFloat(metric.water_saved_liters) || 0) + parseFloat(params[5]);
      return { rows: [metric] };
    }

    if (lowerText.startsWith('update users set last_login_at = now()')) {
      return { rows: [] };
    }

    if (lowerText.includes('select first_name || \' \' || last_name as name')) {
      return {
        rows: this.db.users
          .slice()
          .sort((a, b) => (b.total_points_earned || 0) - (a.total_points_earned || 0))
          .slice(0, 10)
          .map((user) => ({
            name: [user.first_name, user.last_name].filter(Boolean).join(' '),
            points: user.total_points_earned || 0,
            collected: user.total_plastic_kg || 0,
          }))
      };
    }

    if (lowerText.includes('select id, badge_type, badge_name, description, icon_url, earned_at from user_badges')) {
      return {
        rows: (this.db.user_badges || []).filter((badge) => badge.user_id === params[0])
      };
    }

    if (normalizedText.includes('count(c.id) filter (where c.status = \'pending\') as pending_collections')) {
      const user = this.db.users.find((entry) => entry.id === params[0]);
      return {
        rows: user ? [{
          current_points: user.current_points || 0,
          verified_collections: 0,
          verified_plastic_kg: 0,
          pending_collections: 0,
        }] : []
      };
    }

    if (normalizedText.includes('left join collection_submissions c on c.user_id = u.id and c.status = \'verified\'')) {
      const user = this.db.users.find((entry) => entry.id === params[0]);
      return {
        rows: user ? [{
          first_name: user.first_name || '',
          last_name: user.last_name || '',
          verified_collections: 0,
          verified_plastic_kg: 0,
          latest_verification: null,
        }] : []
      };
    }

    if (lowerText.includes('select total_plastic_kg, co2_saved_kg, energy_saved_kwh, trees_saved, water_saved_liters')) {
      const stats = this.db.impact_metrics.find(m => m.user_id === params[0]);
      return { rows: stats ? [stats] : [] };
    }

    if (lowerText.includes('select id, points_transacted, transaction_type, reference_type, description, timestamp')) {
      const trans = this.db.transactions.filter(t => t.user_id === params[0])
        .slice(0, params[1] || 5);
      return { rows: trans };
    }

    if (lowerText.includes('select id, email, phone_number, first_name, last_name, profile_image_url')) {
      const user = this.db.users.find(u => u.id === params[0]);
      return { rows: user ? [user] : [] };
    }

    return { rows: [] };
  }

  release() {
    // No-op
  }
}

class MockPool {
  constructor() {
    this.db = {
      users: [],
      transactions: [],
      impact_metrics: [],
      user_badges: []
    };
    logger.info('Initialized Mock Database Pool with Extended Support');
  }

  async connect() {
    return new MockClient(this.db);
  }

  async query(text, params = []) {
    const client = await this.connect();
    return client.query(text, params);
  }

  on(event, callback) {
    // No-op for events
  }
}

module.exports = { MockPool };
