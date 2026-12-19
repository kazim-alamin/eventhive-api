import type { RequestHandler } from "express";
import sendResponse from "../../utils/sendResponse.js";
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
