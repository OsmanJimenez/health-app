import { Injectable, inject } from '@angular/core';

import { ProductImageUrlResolver } from '@core/catalog/contracts/product-image-url-resolver';

import { SUPABASE_CLIENT } from '../client/supabase-client';

interface CachedUrl {
  readonly url: string;
  readonly expiresAt: number;
}

@Injectable()
export class SupabaseProductImageUrlResolver extends ProductImageUrlResolver {
  private readonly client = inject(SUPABASE_CLIENT);
  private readonly cache = new Map<string, CachedUrl>();

  async resolve(storagePath: string): Promise<string | undefined> {
    const path = storagePath.trim();
    if (!path) return undefined;
    const cached = this.cache.get(path);
    if (cached && cached.expiresAt > Date.now()) return cached.url;
    const { data, error } = await this.client.storage
      .from('product-images')
      .createSignedUrl(path, 3600);
    if (error) return undefined;
    this.cache.set(path, { url: data.signedUrl, expiresAt: Date.now() + 55 * 60 * 1000 });
    return data.signedUrl;
  }
  invalidate(storagePath?: string): void {
    if (storagePath) this.cache.delete(storagePath);
    else this.cache.clear();
  }
}
