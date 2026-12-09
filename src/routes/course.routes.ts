import { Router } from "express";
import {
    getCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse
} from "../controllers/course.controller";
import { validate } from "../middleware/validate.middleware";
import { authenticateJWT } from "../middleware/auth.middleware";
import {
    createCourseZSchema,
    updateCourseZSchema,
    courseParamsSchema
} from "../schemas/course.schema";

const router = Router();

router.get("/", getCourses);
router.get("/:id", validate(courseParamsSchema), getCourseById);
router.post("/", authenticateJWT, validate(createCourseZSchema), createCourse);
router.put("/:id", authenticateJWT, validate(updateCourseZSchema), updateCourse);
router.delete("/:id", authenticateJWT, validate(courseParamsSchema), deleteCourse);

export default router;