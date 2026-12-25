import type { Request, RequestHandler, Response } from "express";
import { AppError } from "../../utils/AppError.js";
import { comparePassword } from "../../utils/password.js";
import sendResponse from "../../utils/sendResponse.js";
import { generateAccessToken } from "../../utils/token.js";
import * as authService from "./auth.service.js";

export const signup: RequestHandler = async (req, res) => {
  const user = await authService.createUser(req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "User registered successfully",
    data: user,
  });
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body as {
    email: string;
    password: string;
  };

  const user = await authService.findUserByEmail(email.trim().toLowerCase());

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = generateAccessToken({
    id: user.id,
    role: user.role,
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Login successful",
    data: {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
};
