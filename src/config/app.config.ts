import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Application Configuration Reader
 * Equivalent to AppConfigReader.cs - Provides access to configuration values
 */
export class AppConfig {
  private static instance: AppConfig; 
  private readonly environment: string;

  private constructor() {
    this.environment = process.env.ENVIRONMENT || 'QA';
    this.validateEnvironment();
  }

  public static getInstance(): AppConfig {
    if (!AppConfig.instance) {
      AppConfig.instance = new AppConfig();
    }
    return AppConfig.instance;
  }

  private validateEnvironment(): void {
    const validEnvironments = ['QA', 'UAT', 'Production'];
    if (!validEnvironments.includes(this.environment)) {
      throw new Error(
        `Invalid environment '${this.environment}'. Valid values are: ${validEnvironments.join(', ')}`
      );
    }
  }

  /**
   * Gets the current environment name
   */
  public static getEnvironment(): string {
    return AppConfig.getInstance().environment;
  }

  /**
   * Gets the base URL for the current environment
   */
  public static getBaseUrl(): string {
    const env = AppConfig.getEnvironment();
    return process.env[`BASE_URL_${env}`] || process.env.BASE_URL || '';
  }

  /**
   * Gets the server URL for the current environment
   */
  public static getServerUrl(): string {
    const env = AppConfig.getEnvironment();
    return process.env[`SERVER_URL_${env}`] || '';
  }

  /**
   * Gets the database connection config for the current environment
   */
  public static getConnectionConfig(): DatabaseConfig {
    const env = AppConfig.getEnvironment();
    const connectionString = process.env[`DB_CONNECTION_${env}`] || '';
    
    return AppConfig.parseConnectionString(connectionString);
  }

  /**
   * Parses a SQL Server connection string into a config object
   */
  private static parseConnectionString(connectionString: string): DatabaseConfig {
    const params: Record<string, string> = {};
    connectionString.split(';').forEach(part => {
      const [key, value] = part.split('=');
      if (key && value) {
        params[key.trim().toLowerCase()] = value.trim();
      }
    });

    return {
      server: params['server'] || params['data source'] || '',
      database: params['database'] || params['initial catalog'] || '',
      user: params['user id'] || params['uid'] || '',
      password: params['password'] || params['pwd'] || '',
      options: {
        encrypt: true,
        trustServerCertificate: params['trustservercertificate'] === 'true',
      },
    };
  }

  /**
   * Gets login credentials from .env
   */
  public static getLoginCredentials(): { username: string; password: string } {
    const username = process.env.LOGIN_USERNAME || '';
    const password = process.env.LOGIN_PASSWORD || '';

    if (!username || !password) {
      throw new Error(
        'LOGIN_USERNAME and LOGIN_PASSWORD must be set in .env'
      );
    }

    return { username, password };
  }

  /**
   * Gets the browser configuration
   */
  public static getBrowser(): string {
    return process.env.BROWSER || 'chrome';
  }

  /**
   * Checks if headless mode is enabled
   */
  public static isHeadless(): boolean {
    return process.env.HEADLESS === 'true';
  }

  /**
   * Gets a configuration value by key
   */
  public static get(key: string): string {
    const value = process.env[key];
    if (value === undefined) {
      throw new Error(`Configuration key '${key}' is not defined`);
    }
    return value;
  }

  /**
   * Gets a configuration value or returns default
   */
  public static getOrDefault(key: string, defaultValue: string): string {
    return process.env[key] || defaultValue;
  }

  // Email Settings
  public static getEmailConfig(): EmailConfig {
    return {
      enabled: process.env.EMAIL_ENABLED === 'true',
      smtpServer: process.env.SMTP_SERVER || 'smtp.office365.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      senderEmail: process.env.SENDER_EMAIL || '',
      senderName: process.env.SENDER_NAME || 'Test Automation',
      senderPassword: process.env.SENDER_PASSWORD || '',
      recipients: (process.env.RECIPIENTS || '').split(',').filter(r => r.trim()),
    };
  }
}

// Type definitions
export interface DatabaseConfig {
  server: string;
  database: string;
  user: string;
  password: string;
  options: {
    encrypt: boolean;
    trustServerCertificate: boolean;
  };
}

export interface EmailConfig {
  enabled: boolean;
  smtpServer: string;
  port: number;
  senderEmail: string;
  senderName: string;
  senderPassword: string;
  recipients: string[];
}
