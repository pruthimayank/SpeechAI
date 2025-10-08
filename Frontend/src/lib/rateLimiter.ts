// Rate limiting for free users
const FREE_DAILY_LIMIT = 10;
const STORAGE_KEY = "speechai_free_usage";

interface UsageData {
  count: number;
  date: string;
}

export function getRemainingConversions(): number {
  // Check if user is logged in
  if (typeof window === "undefined") return FREE_DAILY_LIMIT;
  
  const token = localStorage.getItem("token");
  if (token) {
    return -1; // -1 means unlimited (logged in)
  }

  const today = new Date().toDateString();
  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return FREE_DAILY_LIMIT;
  }

  try {
    const data: UsageData = JSON.parse(stored);
    
    // Reset if it's a new day
    if (data.date !== today) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ count: 0, date: today })
      );
      return FREE_DAILY_LIMIT;
    }

    return Math.max(0, FREE_DAILY_LIMIT - data.count);
  } catch {
    return FREE_DAILY_LIMIT;
  }
}

export function incrementUsage(): boolean {
  // Check if user is logged in
  if (typeof window === "undefined") return false;
  
  const token = localStorage.getItem("token");
  if (token) {
    return true; // Unlimited for logged in users
  }

  const today = new Date().toDateString();
  const stored = localStorage.getItem(STORAGE_KEY);

  let data: UsageData;

  if (!stored) {
    data = { count: 0, date: today };
  } else {
    try {
      data = JSON.parse(stored);
      
      // Reset if it's a new day
      if (data.date !== today) {
        data = { count: 0, date: today };
      }
    } catch {
      data = { count: 0, date: today };
    }
  }

  // Check if limit reached
  if (data.count >= FREE_DAILY_LIMIT) {
    return false;
  }

  // Increment count
  data.count += 1;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  
  return true;
}

export function isRateLimited(): boolean {
  return getRemainingConversions() === 0;
}

export function isLoggedIn(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem("token");
}

