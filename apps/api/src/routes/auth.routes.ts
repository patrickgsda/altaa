import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  signupSchema,
  loginSchema,
  acceptInviteSchema,
} from "../validators/auth.validators";

const router = Router();
const authController = new AuthController();

// Rotas públicas
router.post(
  "/signup",
  validate(signupSchema),
  authController.signup.bind(authController)
);
router.post(
  "/login",
  validate(loginSchema),
  authController.login.bind(authController)
);
router.post(
  "/accept-invite",
  validate(acceptInviteSchema),
  authController.acceptInvite.bind(authController)
);

// Rotas autenticadas
router.post(
  "/logout",
  authenticate,
  authController.logout.bind(authController)
);
router.get("/me", authenticate, authController.me.bind(authController));

export default router;
