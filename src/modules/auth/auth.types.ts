export type Role = "attendee" | "organizer";

export type UserRow = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
};

export type PublicUser = Omit<UserRow, "password">;

export type SignupInput = {
  name: string;
  email: string;
  password: string;
  role: Role;
};

export type LoginInput = { email: string; password: string };

export type AuthUser = { id: string; role: Role };
