import * as sql from 'mssql';
import { AppConfig, DatabaseConfig } from '../config/app.config';

/**
 * Test Data Repository
 * Equivalent to TestDataRepository.cs - Centralized repository for accessing test data from database
 */
export class TestDataRepository {
  private pool: sql.ConnectionPool | null = null;
  private cache: Map<string, any> = new Map();
  private currentEnvironment: string;

  constructor() {
    this.currentEnvironment = AppConfig.getEnvironment();
  }

  // ============================================================
  // Connection Management
  // ============================================================

  /**
   * Initialize database connection
   */
  async initialize(): Promise<void> {
    if (this.pool) return;

    try {
      const config = AppConfig.getConnectionConfig();
      
      const sqlConfig: sql.config = {
        server: config.server,
        database: config.database,
        user: config.user,
        password: config.password,
        options: {
          encrypt: config.options.encrypt,
          trustServerCertificate: config.options.trustServerCertificate,
        },
        connectionTimeout: 30000,
        requestTimeout: 30000,
      };

      this.pool = await sql.connect(sqlConfig);
      console.log(`✅ Database connection validated: ${config.database}`);
    } catch (error) {
      throw new Error(`❌ Database initialization failed: ${error}`);
    }
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.close();
      this.pool = null;
      console.log('🔌 Database connection closed');
    }
  }

  /**
   * Pre-cache shared data for performance optimization
   */
  async preCacheSharedData(): Promise<void> {
    try {
      // Cache environment configuration
      await this.getEnvironmentConfig();
      console.log('📦 Pre-cached environment config');

      // Cache job defaults
      const jobDefaults = await this.getJobDefaults();
      console.log(`📦 Pre-cached ${Object.keys(jobDefaults).length} job defaults`);
    } catch (error) {
      console.log(`⚠️ Pre-caching warning: ${error}`);
    }
  }

  // ============================================================
  // Environment Configuration
  // ============================================================

  /**
   * Get environment configuration (BaseUrl, ServerUrl)
   */
  async getEnvironmentConfig(): Promise<{ baseUrl: string; serverUrl: string }> {
    const cacheKey = 'EnvConfig';
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const query = `
      SELECT BaseUrl, ServerUrl
      FROM TestData.TestEnvironmentConfig
      WHERE EnvironmentName = @EnvironmentName
    `;

    try {
      const result = await this.pool!
        .request()
        .input('EnvironmentName', sql.VarChar, this.currentEnvironment)
        .query(query);

      if (result.recordset.length === 0) {
        throw new Error(`No configuration found for environment: ${this.currentEnvironment}`);
      }

      const config = {
        baseUrl: result.recordset[0].BaseUrl,
        serverUrl: result.recordset[0].ServerUrl,
      };

      this.cache.set(cacheKey, config);
      console.log(`✅ Environment config loaded: ${this.currentEnvironment}`);
      
      return config;
    } catch (error) {
      throw new Error(`❌ Failed to get environment config: ${error}`);
    }
  }

  /**
   * Get base URL for current environment
   */
  async getBaseUrl(): Promise<string> {
    const config = await this.getEnvironmentConfig();
    return config.baseUrl;
  }

  /**
   * Get server URL for current environment
   */
  async getServerUrl(): Promise<string> {
    const config = await this.getEnvironmentConfig();
    return config.serverUrl;
  }

  // ============================================================
  // User Credentials
  // ============================================================

  /**
   * Get credentials by role and environment
   */
  async getCredentialsByRole(role: string): Promise<{ username: string; password: string }> {
    const cacheKey = `Role_${role}_${this.currentEnvironment}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const query = `
      SELECT Username, Password
      FROM TestData.TestUsers
      WHERE Role = @Role
      AND Environment = @Environment
      AND IsActive = 1
    `;

    try {
      const result = await this.pool!
        .request()
        .input('Role', sql.VarChar, role)
        .input('Environment', sql.VarChar, this.currentEnvironment)
        .query(query);

      if (result.recordset.length === 0) {
        throw new Error(
          `No credentials found for role '${role}' in environment '${this.currentEnvironment}'`
        );
      }

      const credentials = {
        username: result.recordset[0].Username,
        password: result.recordset[0].Password,
      };

      this.cache.set(cacheKey, credentials);
      console.log(`✅ Credentials loaded for role: ${role} in ${this.currentEnvironment}`);
      
      return credentials;
    } catch (error) {
      throw new Error(`❌ Failed to get credentials for role '${role}': ${error}`);
    }
  }

  /**
   * Get credentials by username
   */
  async getCredentialsByUsername(username: string): Promise<{ username: string; password: string }> {
    const cacheKey = `User_${username}_${this.currentEnvironment}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const query = `
      SELECT Username, Password
      FROM TestData.TestUsers
      WHERE Username = @Username
      AND Environment = @Environment
      AND IsActive = 1
    `;

    try {
      const result = await this.pool!
        .request()
        .input('Username', sql.VarChar, username)
        .input('Environment', sql.VarChar, this.currentEnvironment)
        .query(query);

      if (result.recordset.length === 0) {
        throw new Error(
          `No credentials found for username '${username}' in environment '${this.currentEnvironment}'`
        );
      }

      const credentials = {
        username: result.recordset[0].Username,
        password: result.recordset[0].Password,
      };

      this.cache.set(cacheKey, credentials);
      console.log(`✅ Credentials loaded for username: ${username}`);
      
      return credentials;
    } catch (error) {
      throw new Error(`❌ Failed to get credentials for username '${username}': ${error}`);
    }
  }

  // ============================================================
  // Job Defaults
  // ============================================================

  /**
   * Get job default values
   */
  async getJobDefaults(): Promise<Record<string, string>> {
    const cacheKey = 'JobDefaults';
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const query = `
      SELECT FieldName, FieldValue
      FROM TestData.TestJobDefaults
    `;

    try {
      const result = await this.pool!.request().query(query);

      const jobDefaults: Record<string, string> = {};
      
      for (const row of result.recordset) {
        jobDefaults[row.FieldName] = row.FieldValue;
      }

      if (Object.keys(jobDefaults).length === 0) {
        console.log('⚠️ No job defaults found');
        return {};
      }

      this.cache.set(cacheKey, jobDefaults);
      console.log(`✅ Job defaults loaded (${Object.keys(jobDefaults).length} fields)`);
      
      return jobDefaults;
    } catch (error) {
      throw new Error(`❌ Failed to get job defaults: ${error}`);
    }
  }

  /**
   * Get specific job default value
   */
  async getJobDefault(fieldName: string): Promise<string | undefined> {
    const defaults = await this.getJobDefaults();
    return defaults[fieldName];
  }

  // ============================================================
  // Builder Data
  // ============================================================

  /**
   * Get builder data by name
   */
  async getBuilderByName(builderName: string): Promise<BuilderData | null> {
    const query = `
      SELECT BuilderName, CompanyName, SubdivisionName, DefaultPlanGroup
      FROM TestData.TestBuilders
      WHERE BuilderName = @BuilderName
      AND Environment = @Environment
    `;

    try {
      const result = await this.pool!
        .request()
        .input('BuilderName', sql.VarChar, builderName)
        .input('Environment', sql.VarChar, this.currentEnvironment)
        .query(query);

      if (result.recordset.length === 0) {
        return null;
      }

      return {
        builderName: result.recordset[0].BuilderName,
        companyName: result.recordset[0].CompanyName,
        subdivisionName: result.recordset[0].SubdivisionName,
        defaultPlanGroup: result.recordset[0].DefaultPlanGroup,
      };
    } catch (error) {
      console.log(`⚠️ Failed to get builder '${builderName}': ${error}`);
      return null;
    }
  }

  // ============================================================
  // Cache Management
  // ============================================================

  /**
   * Clear all cached data
   */
  clearCache(): void {
    this.cache.clear();
    console.log('🗑️ TestDataRepository cache cleared');
  }

  /**
   * Test database connection
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.initialize();
      console.log('✅ Database connection successful');
      return true;
    } catch (error) {
      console.log(`❌ Database connection failed: ${error}`);
      return false;
    }
  }
}

// Type definitions
export interface BuilderData {
  builderName: string;
  companyName: string;
  subdivisionName: string;
  defaultPlanGroup: string;
}

export interface CredentialsData {
  username: string;
  password: string;
}
