const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export interface User {
  id: number;
  telegram_id: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  balance: number;
  streak: number;
  referral_code: string;
}

export interface TapSession {
  taps: number;
  completed: boolean;
  completion_time?: string;
  streak: number;
}

export interface Subscription {
  vless_key: string;
  end_date: string;
  bonus_seconds: number;
}

class ApiClient {
  private getTelegramId(): string {
    // Get from Telegram WebApp
    if (window.Telegram?.WebApp?.initDataUnsafe?.user?.id) {
      return window.Telegram.WebApp.initDataUnsafe.user.id.toString();
    }
    // Fallback for development
    return localStorage.getItem('dev_telegram_id') || '123456789';
  }

  async createUser(userData: {
    username?: string;
    first_name?: string;
    last_name?: string;
    referred_by?: string;
  }): Promise<User> {
    const telegram_id = this.getTelegramId();
    const response = await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ telegram_id, ...userData }),
    });
    return response.json();
  }

  async getUser(): Promise<User> {
    const telegram_id = this.getTelegramId();
    const response = await fetch(`${API_URL}/users/${telegram_id}`);
    return response.json();
  }

  async getTapSession(): Promise<TapSession> {
    const telegram_id = this.getTelegramId();
    const response = await fetch(`${API_URL}/taps/${telegram_id}`);
    return response.json();
  }

  async updateTaps(taps: number, completed: boolean, completion_time?: Date): Promise<void> {
    const telegram_id = this.getTelegramId();
    await fetch(`${API_URL}/taps/${telegram_id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taps, completed, completion_time }),
    });
  }

  async claimTapReward(): Promise<{ success: boolean; bonus_seconds: number }> {
    const telegram_id = this.getTelegramId();
    const response = await fetch(`${API_URL}/taps/${telegram_id}/claim`, {
      method: 'POST',
    });
    return response.json();
  }

  async getSubscription(): Promise<Subscription | null> {
    const telegram_id = this.getTelegramId();
    const response = await fetch(`${API_URL}/subscriptions/${telegram_id}`);
    if (response.status === 404) return null;
    return response.json();
  }

  async createSubscription(days: number, price: number): Promise<void> {
    const telegram_id = this.getTelegramId();
    await fetch(`${API_URL}/subscriptions/${telegram_id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ days, price }),
    });
  }

  async deleteSubscription(): Promise<void> {
    const telegram_id = this.getTelegramId();
    await fetch(`${API_URL}/subscriptions/${telegram_id}`, {
      method: 'DELETE',
    });
  }

  async topUpBalance(amount: number, payment_method: string, promo_code?: string): Promise<{ success: boolean; new_balance: number }> {
    const telegram_id = this.getTelegramId();
    const response = await fetch(`${API_URL}/balance/${telegram_id}/topup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, payment_method, promo_code }),
    });
    return response.json();
  }

  async getReferrals(): Promise<{ referral_code: string; referrals: any[] }> {
    const telegram_id = this.getTelegramId();
    const response = await fetch(`${API_URL}/referrals/${telegram_id}`);
    return response.json();
  }

  async getTransactions(): Promise<any[]> {
    const telegram_id = this.getTelegramId();
    const response = await fetch(`${API_URL}/transactions/${telegram_id}`);
    return response.json();
  }
}

export const api = new ApiClient();

// Telegram WebApp types
declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        initDataUnsafe: {
          user?: {
            id: number;
            first_name: string;
            last_name?: string;
            username?: string;
          };
        };
        ready: () => void;
        expand: () => void;
      };
    };
  }
}
