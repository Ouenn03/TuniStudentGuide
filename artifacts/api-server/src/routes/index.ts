import { Router, type IRouter } from "express";
import healthRouter from "./health";
import storageRouter from "./storage";

import usersRouter from "./users";
import documentsRouter from "./documents";
import agenciesRouter from "./agencies";
import translatorsRouter from "./translators";
import checklistsRouter from "./checklists";
import deadlinesRouter from "./deadlines";
import templatesRouter from "./templates";
import forumRouter from "./forum";

const router: IRouter = Router();

router.use(healthRouter);
router.use(storageRouter);
router.use(usersRouter);
router.use(documentsRouter);
router.use(agenciesRouter);
router.use(translatorsRouter);
router.use(checklistsRouter);
router.use(deadlinesRouter);
router.use(templatesRouter);
router.use(forumRouter);

export default router;
