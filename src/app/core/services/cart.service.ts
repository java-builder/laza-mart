import { Injectable, computed, signal } from '@angular/core';
import { ProductResponse } from '../models/product.model';

export interface CartItem {
  product: ProductResponse;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>([]);

  readonly totalCount = computed(() =>
    this.items().reduce((sum, item) => sum + item.quantity, 0)
  );

  readonly totalAmount = computed(() =>
    this.items().reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  );

  addItem(product: ProductResponse, quantity = 1): void {
    const safeQty = Math.max(1, quantity);
    this.items.update((list) => {
      const existing = list.find((i) => i.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(existing.quantity + safeQty, product.stockQuantity);
        return list.map((i) =>
          i.product.id === product.id ? { ...i, quantity: nextQty } : i
        );
      }
      return [...list, { product, quantity: Math.min(safeQty, product.stockQuantity) }];
    });
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }
    this.items.update((list) =>
      list.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(quantity, i.product.stockQuantity) }
          : i
      )
    );
  }

  removeItem(productId: string): void {
    this.items.update((list) => list.filter((i) => i.product.id !== productId));
  }

  clear(): void {
    this.items.set([]);
  }
}
