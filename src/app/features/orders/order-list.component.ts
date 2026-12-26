import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PageResponse } from '../../core/models/api.model';
import { OrderResponse } from '../../core/models/order.model';
import { AuthService } from '../../core/services/auth.service';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './order-list.component.html',
})
export class OrderListComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);

  @ViewChild('detailDialog') detailDialog?: ElementRef<HTMLDialogElement>;

  readonly mode = signal<'my' | 'all'>('my');
  readonly orders = signal<OrderResponse[]>([]);
  readonly pageInfo = signal<PageResponse<OrderResponse> | null>(null);
  readonly selectedOrder = signal<OrderResponse | null>(null);
  readonly loading = signal(true);

  ngOnInit(): void {
    const routeMode = (this.route.snapshot.data['mode'] as 'my' | 'all') || 'my';
    this.mode.set(routeMode);
    this.loadOrders(1);
  }

  loadOrders(page = 1): void {
    this.loading.set(true);
    const obs =
      this.mode() === 'all'
        ? this.orderService.getAll(page, 10)
        : this.orderService.getMyOrders(page, 10);

    obs.subscribe({
      next: (res) => {
        this.pageInfo.set(res.data);
        this.orders.set(res.data.data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.error(err?.error?.message || 'Không thể tải danh sách đơn hàng');
      },
    });
  }

  openDetail(order: OrderResponse): void {
    this.selectedOrder.set(order);
    this.detailDialog?.nativeElement.showModal();
  }

  closeDetail(): void {
    this.detailDialog?.nativeElement.close();
  }

  confirmOrder(order: OrderResponse): void {
    this.orderService.confirm(order.id).subscribe({
      next: () => {
        this.toast.success(`Đã xác nhận đơn ${order.orderCode}`);
        this.loadOrders(this.pageInfo()?.currentPage ?? 1);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Xác nhận đơn thất bại'),
    });
  }

  cancelOrder(order: OrderResponse): void {
    this.orderService.cancel(order.id).subscribe({
      next: () => {
        this.toast.success(`Đã hủy đơn ${order.orderCode}`);
        this.loadOrders(this.pageInfo()?.currentPage ?? 1);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Hủy đơn thất bại'),
    });
  }

  refundOrder(order: OrderResponse): void {
    this.orderService.refund(order.id).subscribe({
      next: () => {
        this.toast.success(`Đã hoàn tiền đơn ${order.orderCode}`);
        this.loadOrders(this.pageInfo()?.currentPage ?? 1);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Hoàn tiền thất bại'),
    });
  }
}
