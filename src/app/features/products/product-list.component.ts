import { CurrencyPipe } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PageResponse } from '../../core/models/api.model';
import { CheckoutMethod } from '../../core/models/payment.model';
import {
  CategoryResponse,
  ProductResponse,
  ProductStatus,
} from '../../core/models/product.model';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { CategoryService } from '../../core/services/category.service';
import { OrderService } from '../../core/services/order.service';
import { PaymentService } from '../../core/services/payment.service';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';

const CARD_GRADIENTS = [
  'from-orange-50 via-amber-50 to-rose-50',
  'from-indigo-50 via-blue-50 to-cyan-50',
  'from-fuchsia-50 via-pink-50 to-rose-50',
  'from-emerald-50 via-teal-50 to-cyan-50',
  'from-violet-50 via-purple-50 to-indigo-50',
  'from-amber-50 via-yellow-50 to-orange-50',
];

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './product-list.component.html',
})
export class ProductListComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly orderService = inject(OrderService);
  private readonly paymentService = inject(PaymentService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  protected readonly cart = inject(CartService);

  @ViewChild('productDialog') productDialog?: ElementRef<HTMLDialogElement>;
  @ViewChild('categoryDialog') categoryDialog?: ElementRef<HTMLDialogElement>;
  @ViewChild('cartDialog') cartDialog?: ElementRef<HTMLDialogElement>;

  readonly products = signal<ProductResponse[]>([]);
  readonly categories = signal<CategoryResponse[]>([]);
  readonly pageInfo = signal<PageResponse<ProductResponse> | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly placingOrder = signal(false);
  readonly editingProduct = signal<ProductResponse | null>(null);
  readonly selectedPaymentMethod = signal<CheckoutMethod>('COD');

  readonly paymentMethods: { value: CheckoutMethod; label: string; hint: string }[] = [
    { value: 'COD', label: 'Thanh toán COD', hint: 'Trả tiền khi nhận hàng' },
    { value: 'VNPAY', label: 'VNPay', hint: 'ATM / QR / Ngân hàng VN' },
    { value: 'STRIPE', label: 'Stripe', hint: 'Thẻ Visa / MasterCard' },
  ];

  filterKeyword = '';
  filterCategoryId = '';
  filterStatus: ProductStatus | '' = '';
  filterMinPrice: number | null = null;
  filterMaxPrice: number | null = null;

  formSku = '';
  formName = '';
  formDescription = '';
  formThumbnail = '';
  formPrice = 0;
  formStock = 0;
  formStatus: ProductStatus = 'ACTIVE';
  formCategoryId = '';

  catName = '';
  catDesc = '';
  orderNote = '';

  ngOnInit(): void {
    this.loadCategories();
    this.route.queryParams.subscribe((params) => {
      if (params['keyword'] !== undefined) {
        this.filterKeyword = params['keyword'] || '';
      }
      this.loadProducts(1);
      if (params['cart'] === 'open' && this.cart.totalCount() > 0) {
        setTimeout(() => this.openCartDialog());
      }
    });
  }

  cardGradient(sku: string): string {
    let hash = 0;
    for (let i = 0; i < sku.length; i++) {
      hash = (hash * 31 + sku.charCodeAt(i)) % CARD_GRADIENTS.length;
    }
    return CARD_GRADIENTS[Math.abs(hash) % CARD_GRADIENTS.length];
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (res) => this.categories.set(res.data),
      error: () => {},
    });
  }

  selectCategory(categoryId: string): void {
    this.filterCategoryId = categoryId;
    this.loadProducts(1);
  }

  loadProducts(page = 1): void {
    this.loading.set(true);
    this.productService
      .getAll(page, 12, {
        keyword: this.filterKeyword,
        categoryId: this.filterCategoryId,
        status: this.filterStatus,
        minPrice: this.filterMinPrice,
        maxPrice: this.filterMaxPrice,
      })
      .subscribe({
        next: (res) => {
          this.pageInfo.set(res.data);
          this.products.set(res.data.data);
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
          this.toast.error(err?.error?.message || 'Không thể tải danh sách sản phẩm');
        },
      });
  }

  applyFilters(): void {
    this.loadProducts(1);
  }

  resetFilters(): void {
    this.filterKeyword = '';
    this.filterCategoryId = '';
    this.filterStatus = '';
    this.filterMinPrice = null;
    this.filterMaxPrice = null;
    this.loadProducts(1);
  }

  addToCart(product: ProductResponse): void {
    this.cart.addItem(product);
    this.toast.success(`Đã thêm "${product.name}" vào giỏ hàng`);
  }

  openProductDialog(product?: ProductResponse): void {
    if (product) {
      this.editingProduct.set(product);
      this.formSku = product.sku;
      this.formName = product.name;
      this.formDescription = product.description ?? '';
      this.formThumbnail = product.thumbnail ?? '';
      this.formPrice = product.price;
      this.formStock = product.stockQuantity;
      this.formStatus = product.status;
      this.formCategoryId = product.categoryId ?? '';
    } else {
      this.editingProduct.set(null);
      this.formSku = '';
      this.formName = '';
      this.formDescription = '';
      this.formThumbnail = '';
      this.formPrice = 10;
      this.formStock = 10;
      this.formStatus = 'ACTIVE';
      this.formCategoryId = '';
    }
    this.productDialog?.nativeElement.showModal();
  }

  closeProductDialog(): void {
    this.productDialog?.nativeElement.close();
  }

  saveProduct(): void {
    this.saving.set(true);
    const editing = this.editingProduct();

    const obs = editing
      ? this.productService.update(editing.id, {
          name: this.formName,
          description: this.formDescription,
          thumbnail: this.formThumbnail || undefined,
          price: Number(this.formPrice),
          stockQuantity: Number(this.formStock),
          status: this.formStatus,
          categoryId: this.formCategoryId,
        })
      : this.productService.create({
          sku: this.formSku,
          name: this.formName,
          description: this.formDescription,
          thumbnail: this.formThumbnail || undefined,
          price: Number(this.formPrice),
          stockQuantity: Number(this.formStock),
          categoryId: this.formCategoryId || undefined,
        });

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeProductDialog();
        this.toast.success(editing ? 'Cập nhật sản phẩm thành công' : 'Thêm sản phẩm thành công');
        this.loadProducts(this.pageInfo()?.currentPage ?? 1);
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err?.error?.message || 'Lưu sản phẩm thất bại');
      },
    });
  }

  openCategoryDialog(): void {
    this.catName = '';
    this.catDesc = '';
    this.categoryDialog?.nativeElement.showModal();
  }

  saveCategory(): void {
    if (!this.catName.trim()) return;
    this.categoryService
      .create({ name: this.catName.trim(), description: this.catDesc || undefined })
      .subscribe({
        next: () => {
          this.categoryDialog?.nativeElement.close();
          this.toast.success('Tạo danh mục thành công');
          this.loadCategories();
        },
        error: (err) => this.toast.error(err?.error?.message || 'Tạo danh mục thất bại'),
      });
  }

  deleteProduct(product: ProductResponse): void {
    this.productService.delete(product.id).subscribe({
      next: () => {
        this.toast.success(`Đã xóa "${product.name}"`);
        this.loadProducts(this.pageInfo()?.currentPage ?? 1);
      },
      error: (err) => {
        this.toast.error(err?.error?.message || 'Xóa sản phẩm thất bại');
      },
    });
  }

  openCartDialog(): void {
    this.cartDialog?.nativeElement.showModal();
  }

  closeCartDialog(): void {
    this.cartDialog?.nativeElement.close();
  }

  checkout(): void {
    if (!this.auth.isAuthenticated()) {
      this.closeCartDialog();
      this.toast.info('Vui lòng đăng nhập để đặt hàng');
      this.router.navigate(['/login']);
      return;
    }

    this.placingOrder.set(true);
    this.orderService
      .create({
        items: this.cart.items().map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
        })),
        note: this.orderNote || undefined,
      })
      .subscribe({
        next: (res) => {
          const orderCode = res.data.orderCode;
          const method = this.selectedPaymentMethod();
          this.cart.clear();
          this.orderNote = '';

          if (method === 'COD') {
            this.placingOrder.set(false);
            this.closeCartDialog();
            this.toast.success(`Đặt hàng thành công! Mã đơn: ${orderCode}`);
            this.router.navigate(['/orders']);
            return;
          }

          this.paymentService
            .initiate({ orderCode, paymentGateway: method })
            .subscribe({
              next: (payRes) => {
                this.placingOrder.set(false);
                this.closeCartDialog();
                window.location.href = payRes.data.paymentUrl;
              },
              error: (err) => {
                this.placingOrder.set(false);
                this.closeCartDialog();
                this.toast.error(
                  err?.error?.message || `Đơn ${orderCode} đã tạo nhưng khởi tạo ${method} thất bại`
                );
                this.router.navigate(['/orders']);
              },
            });
        },
        error: (err) => {
          this.placingOrder.set(false);
          this.toast.error(err?.error?.message || 'Đặt hàng thất bại');
        },
      });
  }
}
