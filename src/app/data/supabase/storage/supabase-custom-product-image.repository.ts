import { Injectable, inject } from '@angular/core';

import { ProductImageUrlResolver } from '@core/catalog/contracts/product-image-url-resolver';
import {
  CustomProductImageFile,
  CustomProductImageRepository,
} from '@core/catalog/repositories/product.repositories';
import { ProductId, UserId } from '@core/user/value-objects/ids';

import { SUPABASE_CLIENT } from '../client/supabase-client';
import { SupabaseErrorMapper } from '../errors/supabase-error.mapper';

@Injectable()
export class SupabaseCustomProductImageRepository extends CustomProductImageRepository {
  private readonly client = inject(SUPABASE_CLIENT);
  private readonly urls = inject(ProductImageUrlResolver);

  async save(userId: UserId, productId: ProductId, file: CustomProductImageFile): Promise<void> {
    const path = `users/${userId.value}/${productId.value}/${crypto.randomUUID()}.${file.extension}`;
    const upload = await this.client.storage.from('product-images').upload(path, file.bytes, {
      contentType: file.mimeType,
      upsert: false,
    });
    if (upload.error) throw new Error('Product image upload failed');
    const linked = await this.client.rpc('set_custom_product_image', {
      p_product_id: productId.value,
      p_storage_path: path,
    });
    if (linked.error) {
      await this.client.storage.from('product-images').remove([path]);
      throw SupabaseErrorMapper.map(linked.error, 'link custom product image');
    }
    this.urls.invalidate(linked.data ?? undefined);
    if (linked.data) await this.client.storage.from('product-images').remove([linked.data]);
  }

  async remove(_userId: UserId, productId: ProductId): Promise<void> {
    const result = await this.client.rpc('remove_custom_product_image', {
      p_product_id: productId.value,
    });
    if (result.error) throw SupabaseErrorMapper.map(result.error, 'remove custom product image');
    if (result.data) {
      this.urls.invalidate(result.data);
      await this.client.storage.from('product-images').remove([result.data]);
    }
  }
}
