import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageResponse } from '../../core/models/api.model';
import { UserDetailsResponse } from '../../core/models/auth.model';
import { RoleDetailResponse } from '../../core/models/rbac.model';
import { RbacService } from '../../core/services/rbac.service';
import { ToastService } from '../../core/services/toast.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './admin-users.component.html',
})
export class AdminUsersComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly rbacService = inject(RbacService);
  private readonly toast = inject(ToastService);

  @ViewChild('assignRoleDialog') assignRoleDialog?: ElementRef<HTMLDialogElement>;

  readonly users = signal<UserDetailsResponse[]>([]);
  readonly availableRoles = signal<RoleDetailResponse[]>([]);
  readonly pageInfo = signal<PageResponse<UserDetailsResponse> | null>(null);
  readonly selectedUser = signal<UserDetailsResponse | null>(null);
  readonly selectedRoleNames = signal<Set<string>>(new Set());
  readonly loading = signal(true);
  readonly saving = signal(false);

  ngOnInit(): void {
    this.loadUsers(1);
    this.rbacService.getRoles().subscribe({
      next: (res) => this.availableRoles.set(res.data),
      error: () => {},
    });
  }

  loadUsers(page = 1): void {
    this.loading.set(true);
    this.userService.getAll(page, 10).subscribe({
      next: (res) => {
        this.pageInfo.set(res.data);
        this.users.set(res.data.data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.error(err?.error?.message || 'Không thể tải danh sách người dùng');
      },
    });
  }

  openAssignRoleDialog(user: UserDetailsResponse): void {
    this.selectedUser.set(user);
    this.selectedRoleNames.set(new Set(user.roles ?? []));
    this.assignRoleDialog?.nativeElement.showModal();
  }

  toggleRole(roleName: string): void {
    const next = new Set(this.selectedRoleNames());
    if (next.has(roleName)) {
      next.delete(roleName);
    } else {
      next.add(roleName);
    }
    this.selectedRoleNames.set(next);
  }

  submitAssignRoles(): void {
    const user = this.selectedUser();
    const roleNames = Array.from(this.selectedRoleNames());
    if (!user || roleNames.length === 0) return;

    this.saving.set(true);
    this.userService.assignRoles(user.id, { roleNames }).subscribe({
      next: () => {
        this.saving.set(false);
        this.assignRoleDialog?.nativeElement.close();
        this.toast.success(`Đã cập nhật vai trò cho ${user.displayName}`);
        this.loadUsers(this.pageInfo()?.currentPage ?? 1);
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err?.error?.message || 'Gán vai trò thất bại');
      },
    });
  }

  deleteUser(user: UserDetailsResponse): void {
    this.userService.delete(user.id).subscribe({
      next: () => {
        this.toast.success(`Đã xóa tài khoản ${user.displayName}`);
        this.loadUsers(this.pageInfo()?.currentPage ?? 1);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Xóa tài khoản thất bại'),
    });
  }
}
