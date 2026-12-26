import { Component, ElementRef, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PermissionResponse, RoleDetailResponse } from '../../core/models/rbac.model';
import { RbacService } from '../../core/services/rbac.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-rbac',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './rbac.component.html',
})
export class RbacComponent implements OnInit {
  private readonly rbacService = inject(RbacService);
  private readonly toast = inject(ToastService);

  @ViewChild('createRoleDialog') createRoleDialog?: ElementRef<HTMLDialogElement>;
  @ViewChild('createPermDialog') createPermDialog?: ElementRef<HTMLDialogElement>;
  @ViewChild('assignDialog') assignDialog?: ElementRef<HTMLDialogElement>;

  readonly activeTab = signal<'roles' | 'permissions'>('roles');
  readonly roles = signal<RoleDetailResponse[]>([]);
  readonly permissions = signal<PermissionResponse[]>([]);
  readonly targetRole = signal<RoleDetailResponse | null>(null);
  readonly selectedPermCodes = signal<Set<string>>(new Set());
  readonly newPermRoleIds = signal<Set<string>>(new Set());
  readonly assignSearch = signal('');

  readonly filteredAssignPermissions = computed(() => {
    const q = this.assignSearch().trim().toLowerCase();
    if (!q) return this.permissions();
    return this.permissions().filter(
      (p) =>
        p.code.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q)
    );
  });

  newRoleName = '';
  newRoleDesc = '';
  newPermCode = '';
  newPermDesc = '';

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.rbacService.getRoles().subscribe({
      next: (res) => this.roles.set(res.data),
      error: (err) => this.toast.error(err?.error?.message || 'Không thể tải danh sách roles'),
    });
    this.rbacService.getPermissions().subscribe({
      next: (res) => this.permissions.set(res.data),
      error: (err) => this.toast.error(err?.error?.message || 'Không thể tải permissions'),
    });
  }

  openCreateRoleDialog(): void {
    this.newRoleName = '';
    this.newRoleDesc = '';
    this.createRoleDialog?.nativeElement.showModal();
  }

  createRole(): void {
    if (!this.newRoleName) return;
    this.rbacService
      .createRole({
        name: this.newRoleName.trim().toUpperCase(),
        description: this.newRoleDesc,
        permissionIds: [],
      })
      .subscribe({
        next: () => {
          this.createRoleDialog?.nativeElement.close();
          this.toast.success('Đã tạo role mới');
          this.loadData();
        },
        error: (err) => this.toast.error(err?.error?.message || 'Tạo role thất bại'),
      });
  }

  openCreatePermissionDialog(): void {
    this.newPermCode = '';
    this.newPermDesc = '';
    this.newPermRoleIds.set(new Set());
    this.createPermDialog?.nativeElement.showModal();
  }

  toggleNewPermRole(roleId: string): void {
    const next = new Set(this.newPermRoleIds());
    if (next.has(roleId)) {
      next.delete(roleId);
    } else {
      next.add(roleId);
    }
    this.newPermRoleIds.set(next);
  }

  createPermission(): void {
    if (!this.newPermCode) return;
    const roleIds = Array.from(this.newPermRoleIds());
    this.rbacService
      .createPermission({
        code: this.newPermCode.trim().toUpperCase(),
        description: this.newPermDesc,
        roleIds: roleIds.length > 0 ? roleIds : undefined,
      })
      .subscribe({
        next: () => {
          this.createPermDialog?.nativeElement.close();
          this.toast.success(
            roleIds.length > 0
              ? `Đã tạo permission và gán cho ${roleIds.length} role`
              : 'Đã tạo permission mới'
          );
          this.loadData();
        },
        error: (err) => this.toast.error(err?.error?.message || 'Tạo permission thất bại'),
      });
  }

  openAssignDialog(role: RoleDetailResponse): void {
    this.targetRole.set(role);
    this.selectedPermCodes.set(new Set());
    this.assignSearch.set('');
    this.assignDialog?.nativeElement.showModal();
  }

  togglePermCode(code: string): void {
    const next = new Set(this.selectedPermCodes());
    if (next.has(code)) {
      next.delete(code);
    } else {
      next.add(code);
    }
    this.selectedPermCodes.set(next);
  }

  submitAssignPermissions(): void {
    const role = this.targetRole();
    const codes = Array.from(this.selectedPermCodes());
    if (!role || codes.length === 0) {
      this.toast.info('Vui lòng chọn ít nhất 1 quyền');
      return;
    }

    this.rbacService.assignPermissions(role.id, { permissionCodes: codes }).subscribe({
      next: () => {
        this.assignDialog?.nativeElement.close();
        this.toast.success(`Đã gán ${codes.length} quyền cho ${role.name}`);
        this.loadData();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Gán quyền thất bại'),
    });
  }
}
