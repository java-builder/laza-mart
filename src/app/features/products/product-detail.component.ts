import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductResponse } from '../../core/models/product.model';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-detail.component.html',
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);
  protected readonly cart = inject(CartService);

  readonly product = signal<ProductResponse | null>(null);
  readonly relatedProducts = signal<ProductResponse[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly quantity = signal(1);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) {
        this.errorMessage.set('Không tìm thấy mã sản phẩm.');
        this.loading.set(false);
        return;
      }
      this.quantity.set(1);
      this.loadProduct(id);
    });
  }

  private loadProduct(id: string): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.product.set(null);
    this.relatedProducts.set([]);

    this.productService.getById(id).subscribe({
      next: (res) => {
        this.product.set(res.data);
        this.loading.set(false);
        this.loadRelated(res.data);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message || 'Không tìm thấy sản phẩm này.');
      },
    });
  }

  private loadRelated(current: ProductResponse): void {
    this.productService
      .getAll(1, 5, { categoryId: current.categoryId || undefined, status: 'ACTIVE' })
      .subscribe({
        next: (res) => {
          const items = res.data.data.filter((p) => p.id !== current.id).slice(0, 4);
          this.relatedProducts.set(items);
        },
        error: () => {},
      });
  }

  decreaseQty(): void {
    this.quantity.update((q) => Math.max(1, q - 1));
  }

  increaseQty(): void {
    const max = this.product()?.stockQuantity ?? 1;
    this.quantity.update((q) => Math.min(max, q + 1));
  }

  addToCart(): void {
    const item = this.product();
    if (!item || item.status !== 'ACTIVE' || item.stockQuantity <= 0) return;
    const qty = this.quantity();
    this.cart.addItem(item, qty);
    this.toast.success(`Đã thêm ${qty} × "${item.name}" vào giỏ hàng`);
  }

  buyNow(): void {
    const item = this.product();
    if (!item || item.status !== 'ACTIVE' || item.stockQuantity <= 0) return;
    this.cart.addItem(item, this.quantity());
    this.router.navigate(['/products'], { queryParams: { cart: 'open' } });
  }
}
