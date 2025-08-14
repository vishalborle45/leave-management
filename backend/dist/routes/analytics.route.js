// routes/analytics.routes.js
import { Router } from "express";
import prisma from "../config/prisma.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { roleMiddleware } from "../middleware/role.middleware.js";
import { Role, LeaveStatus } from "@prisma/client";
const router = Router();
// GET /analytics/leaves
router.get("/leaves", authMiddleware, roleMiddleware([Role.HR, Role.MANAGER]), async (req, res) => {
    try {
        // Total leaves taken by employees
        const leavesTaken = await prisma.leaveApplication.groupBy({
            by: ["applicantId"],
            where: { status: LeaveStatus.APPROVED },
            _sum: { totalDays: true },
            _count: { id: true },
        });
        // Join with employee details
        const data = await Promise.all(leavesTaken.map(async (ind) => {
            const emp = await prisma.user.findUnique({
                where: { id: ind.applicantId },
                select: { id: true, name: true, email: true },
            });
            return {
                ...emp,
                totalDaysTaken: ind._sum.totalDays || 0,
                totalRequests: ind._count.id,
            };
        }));
        res.json({ message: "Leave analytics fetched", data });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
});
export default router;
//# sourceMappingURL=analytics.route.js.map