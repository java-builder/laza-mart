import { CurrencyPipe } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageResponse } from '../../core/models/api.model';
import {
  CategoryResponse,
  ProductResponse,
  ProductStatus,
} from '../../core/models/product.model';
import { AuthService } from '../../core/services/auth.service';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './admin-products.component.html',
})
export class AdminProductsComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);

  @ViewChild('productDialog') productDialog?: ElementRef<HTMLDialogElement>;
  @ViewChild('categoryDialog') categoryDialog?: ElementRef<HTMLDialogElement>;

  readonly products = signal<ProductResponse[]>([]);
  readonly categories = signal<CategoryResponse[]>([]);
  readonly pageInfo = signal<PageResponse<ProductResponse> | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly editingProduct = signal<ProductResponse | null>(null);

  filterKeyword = '';
  filterCategoryId = '';
  filterStatus: ProductStatus | '' = '';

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

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts(1);
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (res) => this.categories.set(res.data),
      error: () => {},
    });
  }

  loadProducts(page = 1): void {
    this.loading.set(true);
    this.productService
      .getAll(page, 10, {
        keyword: this.filterKeyword,
        categoryId: this.filterCategoryId,
        status: this.filterStatus,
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
    this.loadProducts(1);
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
        this.productDialog?.nativeElement.close();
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
      error: (err) => this.toast.error(err?.error?.message || 'Xóa sản phẩm thất bại'),
    });
  }
}
