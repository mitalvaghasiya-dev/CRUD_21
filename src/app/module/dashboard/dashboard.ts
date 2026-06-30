import { DatePipe } from "@angular/common";
import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import Swal from "sweetalert2";
import { Authservice } from "../../core/service/authservice";
import { User } from "../../shared/service/user";

@Component({
  selector: "app-dashboard",
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: "./dashboard.html",
  styleUrl: "./dashboard.scss",
})
export class Dashboard implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(User);
  private authService = inject(Authservice);
  private router = inject(Router);
  private toster = inject(ToastrService);

  users = signal<JsonServerUser[]>([]);
  submitted = signal(false);
  showForm = signal(false);
  editId = signal<number | string | null>(null);
  searchText = signal("");
  currentPage = signal(1);
  pageSize = 8;
  departments = ["IT", "HR", "Sales", "Marketing", "Finance"];

  filteredUsers = computed(() => {
    const search = this.searchText().toLowerCase().trim();

    if (!search) {
      return this.users();
    }

    return this.users().filter((user) => {
      const status = user.isActive ? "active" : "inactive";

      return (
        user.name.toLowerCase().includes(search) ||
        (user.department ?? "").toLowerCase().includes(search) ||
        (user.joiningDate ?? "").toLowerCase().includes(search) ||
        (user.gender ?? "").toLowerCase().includes(search) ||
        status.includes(search)
      );
    });
  });

  totalPages = computed(
    () => Math.ceil(this.filteredUsers().length / this.pageSize) || 1
  );

  pages = computed(() =>
    Array.from({ length: this.totalPages() }, (_, index) => index + 1)
  );

  paginatedUsers = computed(() => {
    const startIndex = (this.currentPage() - 1) * this.pageSize;
    return this.filteredUsers().slice(startIndex, startIndex + this.pageSize);
  });

  userForm = this.fb.group({
    name: ["", [Validators.required, Validators.minLength(3)]],
    department: ["", [Validators.required]],
    joiningDate: ["", [Validators.required]],
    gender: ["Male", [Validators.required]],
    isActive: [true],
  });

  get field() {
    return this.userForm.controls;
  }

  ngOnInit() {
    this.getUsers();
  }

  getUsers() {
    this.userService.getUsers().subscribe({
      next: (res) => {
        this.users.set(res);
        this.currentPage.set(1);
      },
      error: () => {
        this.toster.error("Users not found", "Error");
      },
    });
  }

  openForm() {
    this.showForm.set(true);
    this.resetForm();
  }

  saveUser() {
    this.submitted.set(true);

    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const data: EmployeePayload = {
      name: this.field.name.value ?? "",
      department: this.field.department.value ?? "",
      joiningDate: this.field.joiningDate.value ?? "",
      gender: this.field.gender.value ?? "",
      isActive: this.field.isActive.value ?? false,
    };

    if (this.editId()) {
      this.userService.updateUser(this.editId()!, data).subscribe({
        next: () => {
          this.toster.success("User updated successfully", "Success");
          this.closeForm();
          this.getUsers();
        },
        error: () => {
          this.toster.error("User not updated", "Error");
        },
      });
      return;
    }

    this.userService.addUser(data).subscribe({
      next: () => {
        this.toster.success("User added successfully", "Success");
        this.closeForm();
        this.getUsers();
      },
      error: () => {
        this.toster.error("User not added", "Error");
      },
    });
  }

  editUser(user: JsonServerUser) {
    this.showForm.set(true);
    this.editId.set(user.id);
    this.userForm.patchValue({
      name: user.name,
      department: user.department ?? "",
      joiningDate: user.joiningDate ?? "",
      gender: user.gender ?? "Male",
      isActive: user.isActive ?? false,
    });
  }

  async deleteUser(id: number | string) {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You want to delete this user?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
    });

    if (!result.isConfirmed) {
      return;
    }

    this.userService.deleteUser(id).subscribe({
      next: () => {
        this.toster.success("User deleted successfully", "Success");
        this.getUsers();
      },
      error: () => {
        this.toster.error("User not deleted", "Error");
      },
    });
  }

  onSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchText.set(input.value);
    this.currentPage.set(1);
  }

  previousPage() {
    if (this.currentPage() > 1) {
      this.currentPage.update((page) => page - 1);
    }
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update((page) => page + 1);
    }
  }

  goToPage(page: number) {
    this.currentPage.set(page);
  }

  resetForm() {
    this.submitted.set(false);
    this.editId.set(null);
    this.userForm.reset({
      name: "",
      department: "",
      joiningDate: "",
      gender: "Male",
      isActive: true,
    });
  }

  closeForm() {
    this.showForm.set(false);
    this.resetForm();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(["/login"]);
  }
}
