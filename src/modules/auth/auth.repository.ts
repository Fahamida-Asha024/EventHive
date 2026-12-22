
import { pool } from "../../config/db";

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
}

export const findUserByEmail = async (
  email: string
): Promise<UserRecord | null> => {
  const result = await pool.query<UserRecord>(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  return result.rows[0] || null;
};

export const createUser = async (
  user: CreateUserData
) => {
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [user.name, user.email, user.password, user.role]
  );

  return result.rows[0];
};
