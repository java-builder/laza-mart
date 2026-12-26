export type ProductStatus = 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK';

export interface CategoryResponse {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface CreateCategoryRequest {
  name: string;
  slug?: string;
  description?: string;
}

export interface ProductResponse {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  thumbnail: string | null;
  price: number;
  stockQuantity: number;
  status: ProductStatus;
  categoryId: string | null;
  categoryName: string | null;
}

export interface CreateProductRequest {
  sku: string;
  name: string;
  description?: string;
  thumbnail?: string;
  price: number;
  stockQuantity: number;
  categoryId?: string;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  thumbnail?: string;
  price?: number;
  stockQuantity?: number;
  status?: ProductStatus;
  categoryId?: string;
}

export interface ProductFilter {
  keyword?: string;
  categoryId?: string;
  status?: ProductStatus | '';
  minPrice?: number | null;
  maxPrice?: number | null;
}
