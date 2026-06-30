interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface AuthUser {
  id: number | string;
  name: string;
  email: string;
  password: string;
}

interface JsonServerUser {
  id: number | string;
  name: string;
  department?: string;
  joiningDate?: string;
  gender?: string;
  isActive?: boolean;
}

interface EmployeePayload {
  name: string;
  department: string;
  joiningDate: string;
  gender: string;
  isActive: boolean;
}
