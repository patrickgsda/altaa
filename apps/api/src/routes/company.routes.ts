import { Router } from "express";
import { CompanyController } from "../controllers/company.controller";
import { authenticate } from "../middleware/auth";
import { requireRole } from "../middleware/requireRole";
import { validate, validateQuery } from "../middleware/validate";
import {
  createCompanySchema,
  inviteUserSchema,
  paginationSchema,
} from "../validators/company.validators";

const router = Router();
const companyController = new CompanyController();

// Todas as rotas requerem autenticação
router.use(authenticate);

// Listar empresas do usuário (paginado)
router.get(
  "/",
  validateQuery(paginationSchema),
  companyController.list.bind(companyController)
);

// Criar empresa
router.post(
  "/",
  validate(createCompanySchema),
  companyController.create.bind(companyController)
);

// Selecionar empresa ativa
router.post("/:id/select", companyController.select.bind(companyController));

// Convidar usuário (requer ADMIN)
router.post(
  "/:id/invite",
  requireRole("ADMIN"),
  validate(inviteUserSchema),
  companyController.invite.bind(companyController)
);

// Listar membros (requer MEMBER)
router.get(
  "/:id/members",
  requireRole("MEMBER"),
  companyController.listMembers.bind(companyController)
);

// Remover membro (requer ADMIN)
router.delete(
  "/:id/members/:memberId",
  requireRole("ADMIN"),
  companyController.removeMember.bind(companyController)
);

// Obter detalhes da empresa
router.get(
  "/:id",
  requireRole("MEMBER"),
  companyController.getById.bind(companyController)
);

export default router;
