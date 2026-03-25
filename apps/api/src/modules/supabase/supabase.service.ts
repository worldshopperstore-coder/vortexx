import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private _client: SupabaseClient;
  private _adminClient: SupabaseClient;

  constructor(private config: ConfigService) {}

  onModuleInit() {
    const url = this.config.get<string>('SUPABASE_URL')!;
    const anonKey = this.config.get<string>('SUPABASE_ANON_KEY')!;
    const serviceKey = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY')!;

    this._client = createClient(url, anonKey);

    // Service role client bypasses RLS — use only server-side
    this._adminClient = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    this.logger.log('Supabase clients initialized');
  }

  /** Public client (respects RLS) */
  get client(): SupabaseClient {
    return this._client;
  }

  /** Admin client (bypasses RLS — server-side only) */
  get admin(): SupabaseClient {
    return this._adminClient;
  }

  /** Alias for admin */
  get adminClient(): SupabaseClient {
    return this._adminClient;
  }

  /** Verify a Supabase JWT access token and return the user */
  async verifyToken(token: string) {
    const { data, error } = await this._adminClient.auth.getUser(token);
    if (error || !data.user) return null;
    return data.user;
  }
}
