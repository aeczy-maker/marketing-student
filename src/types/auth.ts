export type AuthUser = {
  id: number;
  student_id: string;
  full_name: string;
  email: string;
  role: "student" | "admin";
};
