export abstract class ProductImageUrlResolver {
  abstract resolve(storagePath: string): Promise<string | undefined>;
  abstract invalidate(storagePath?: string): void;
}
