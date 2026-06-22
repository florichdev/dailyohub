// Утилиты для получения информации о пользователе

export interface UserInfo {
  ip: string;
  browser: string;
  browserVersion: string;
  os: string;
  platform: string;
  screenResolution: string;
  colorDepth: number;
  language: string;
  userAgent: string;
  timezone: string;
  region?: string;
  city?: string;
}

export async function getUserIP(): Promise<string> {
  try {
    // Пробуем российский сервис
    const response = await fetch('https://api.sypexgeo.net/json/');
    const data = await response.json();
    return data.ip || 'Не определен';
  } catch {
    try {
      // Запасной вариант
      const response = await fetch('https://ipwho.is/');
      const data = await response.json();
      return data.ip || 'Не определен';
    } catch {
      return 'Не определен';
    }
  }
}

export async function getUserLocation(ip: string): Promise<{ region?: string; city?: string }> {
  try {
    // Используем Sypex Geo - российский сервис
    const response = await fetch(`https://api.sypexgeo.net/json/${ip}`);
    const data = await response.json();
    
    if (data.city) {
      return {
        region: data.region?.name_ru || data.region?.name_en,
        city: data.city.name_ru || data.city.name_en
      };
    }
    
    // Запасной вариант - ipwho.is
    const response2 = await fetch(`https://ipwho.is/${ip}`);
    const data2 = await response2.json();
    return {
      region: data2.region,
      city: data2.city
    };
  } catch {
    return {};
  }
}

export function getBrowserInfo(): { name: string; version: string } {
  const ua = navigator.userAgent;
  let browserName = 'Unknown';
  let browserVersion = '';

  if (ua.indexOf('Firefox') > -1) {
    browserName = 'Firefox';
    browserVersion = ua.match(/Firefox\/(\d+)/)?.[1] || '';
  } else if (ua.indexOf('Edg') > -1) {
    browserName = 'Edge';
    browserVersion = ua.match(/Edg\/(\d+)/)?.[1] || '';
  } else if (ua.indexOf('Chrome') > -1) {
    browserName = 'Chrome';
    browserVersion = ua.match(/Chrome\/(\d+)/)?.[1] || '';
  } else if (ua.indexOf('Safari') > -1) {
    browserName = 'Safari';
    browserVersion = ua.match(/Version\/(\d+)/)?.[1] || '';
  }

  return { name: browserName, version: browserVersion };
}

export function getOSInfo(): string {
  const ua = navigator.userAgent;
  
  if (ua.indexOf('Win') > -1) {
    if (ua.indexOf('Win64') > -1 || ua.indexOf('x64') > -1) {
      return 'Windows 64-bit';
    }
    return 'Windows';
  }
  if (ua.indexOf('Mac') > -1) return 'macOS';
  if (ua.indexOf('Linux') > -1) return 'Linux';
  if (ua.indexOf('Android') > -1) return 'Android';
  if (ua.indexOf('iOS') > -1) return 'iOS';
  
  return 'Unknown';
}

export function getPlatformInfo(): string {
  const ua = navigator.userAgent;
  
  // Определяем реальную архитектуру
  if (ua.indexOf('Win64') > -1 || ua.indexOf('x64') > -1 || ua.indexOf('WOW64') > -1) {
    return 'Win64';
  }
  
  return navigator.platform;
}

export async function getUserInfo(): Promise<UserInfo> {
  const browser = getBrowserInfo();
  const ip = await getUserIP();
  const location = await getUserLocation(ip);
  
  return {
    ip,
    browser: browser.name,
    browserVersion: browser.version,
    os: getOSInfo(),
    platform: getPlatformInfo(),
    screenResolution: `${window.screen.width}×${window.screen.height}`,
    colorDepth: window.screen.colorDepth,
    language: navigator.language,
    userAgent: navigator.userAgent,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    region: location.region,
    city: location.city
  };
}
