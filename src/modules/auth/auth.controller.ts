import type { Request, RequestHandler, Response } from "express";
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
  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      email.trim().length === 0 ||
      password.length === 0
    ) {
      res.status(400).json({
        message: "Email and password are required",
      });
      return;
    }

    const user = await authService.findUserByEmail(email.trim().toLowerCase());

    if (!user) {
      res.status(401).json({
        message: "Invalid email or password",
      });
      return;
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      res.status(401).json({
        message: "Invalid email or password",
      });
      return;
    }

    const accessToken = generateAccessToken({
      userId: user.id,
      role: user.role,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Login failed",
    });
  }
};
