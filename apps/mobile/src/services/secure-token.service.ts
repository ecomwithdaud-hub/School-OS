import * as SecureStore from 'expo-secure-store';

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export class SecureTokenService {
  private static readonly ACCESS_TOKEN_KEY = 'school_os_access_token';
  private static readonly REFRESH_TOKEN_KEY = 'school_os_refresh_token';
  private static readonly DEVICE_ID_KEY = 'school_os_device_id';

  // In-memory fallback cache for headless tests or web fallback
  private static memoryStorage = new Map<string, string>();

  private static async isSecureStoreAvailable(): Promise<boolean> {
    try {
      if (typeof SecureStore.isAvailableAsync === 'function') {
        return await SecureStore.isAvailableAsync();
      }
      return false;
    } catch {
      return false;
    }
  }

  /**
   * Securely saves access token and optional refresh token in device hardware storage (Keychain/Keystore).
   */
  static async saveTokens(accessToken: string, refreshToken?: string): Promise<void> {
    const isAvailable = await this.isSecureStoreAvailable();

    if (isAvailable) {
      await SecureStore.setItemAsync(this.ACCESS_TOKEN_KEY, accessToken);
      if (refreshToken) {
        await SecureStore.setItemAsync(this.REFRESH_TOKEN_KEY, refreshToken);
      }
    } else {
      this.memoryStorage.set(this.ACCESS_TOKEN_KEY, accessToken);
      if (refreshToken) {
        this.memoryStorage.set(this.REFRESH_TOKEN_KEY, refreshToken);
      }
    }
  }

  /**
   * Retrieves access token from secure storage.
   */
  static async getAccessToken(): Promise<string | null> {
    const isAvailable = await this.isSecureStoreAvailable();
    if (isAvailable) {
      return await SecureStore.getItemAsync(this.ACCESS_TOKEN_KEY);
    }
    return this.memoryStorage.get(this.ACCESS_TOKEN_KEY) || null;
  }

  /**
   * Retrieves refresh token from secure storage.
   */
  static async getRefreshToken(): Promise<string | null> {
    const isAvailable = await this.isSecureStoreAvailable();
    if (isAvailable) {
      return await SecureStore.getItemAsync(this.REFRESH_TOKEN_KEY);
    }
    return this.memoryStorage.get(this.REFRESH_TOKEN_KEY) || null;
  }

  /**
   * Wipes tokens upon sign-out.
   */
  static async clearTokens(): Promise<void> {
    const isAvailable = await this.isSecureStoreAvailable();
    if (isAvailable) {
      await SecureStore.deleteItemAsync(this.ACCESS_TOKEN_KEY);
      await SecureStore.deleteItemAsync(this.REFRESH_TOKEN_KEY);
    }
    this.memoryStorage.delete(this.ACCESS_TOKEN_KEY);
    this.memoryStorage.delete(this.REFRESH_TOKEN_KEY);
  }

  /**
   * Constructs Authorization headers for API calls (Never uses cookies on mobile).
   */
  static async getAuthHeaders(): Promise<Record<string, string>> {
    const token = await this.getAccessToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  /**
   * Registers current device with backend server.
   */
  static async registerDevice(
    apiUrl: string,
    pushToken: string,
    platform: string = 'android',
    deviceName?: string
  ): Promise<any> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(`${apiUrl}/auth/devices`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ pushToken, platform, deviceName }),
    });

    if (!response.ok) {
      throw new Error(`Device registration failed: ${response.statusText}`);
    }

    const data = await response.json();
    if (data.deviceId) {
      const isAvailable = await this.isSecureStoreAvailable();
      if (isAvailable) {
        await SecureStore.setItemAsync(this.DEVICE_ID_KEY, data.deviceId);
      } else {
        this.memoryStorage.set(this.DEVICE_ID_KEY, data.deviceId);
      }
    }
    return data;
  }

  /**
   * Triggers remote sign-out revoking this device and all active refresh tokens.
   */
  static async remoteSignOut(apiUrl: string, deviceId: string): Promise<any> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(`${apiUrl}/auth/devices/${deviceId}`, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      throw new Error(`Remote sign-out failed: ${response.statusText}`);
    }

    await this.clearTokens();
    return await response.json();
  }
}
