
import bcrypt from "bcrypt";
import {
  createUser,
  findUserByEmail,
  CreateUserData,
} from "./auth.repository";

import { AppError } from "../../utils/AppError";
import { generateToken } from "../../utils/jwt";

interface SignupInput {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}

interface LoginInput {
  email: string;
  password: string;
}

export const signupUser = async (data: SignupInput) => {
  const email = data.email.toLowerCase();

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new AppError("Email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const userData: CreateUserData = {
    name: data.name,
    email,
    password: hashedPassword,
    role: data.role || "attendee",
  };

  try {
    const user = await createUser(userData);
    return user;
  } catch (error) {
    const dbError = error as { code?: string };

    if (dbError.code === "23505") {
      throw new AppError("Email already exists", 409);
    }

    throw error;
  }
};

export const loginUser = async (data: LoginInput) => {
  const email = data.email.toLowerCase();

  const user = await findUserByEmail(email);

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordCorrect = await bcrypt.compare(
    data.password,
    user.password
  );

  if (!isPasswordCorrect) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = generateToken({
    id: user.id,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};
