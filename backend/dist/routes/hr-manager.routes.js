import { Router } from "express";
import prisma from "../config/prisma.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { roleMiddleware } from "../middleware/role.middleware.js";
import { Role, LeaveStatus } from "@prisma/client";
import { redisPublisher } from "../config/redis.js";
const router = Router();
/**
 * GET /leave/pending
 * HR & Manager can view all pending leave requests
 */
router.get("/requests", authMiddleware, roleMiddleware([Role.HR, Role.MANAGER, Role.ADMIN]), async (req, res) => {
    try {
        const leaves = await prisma.leaveApplication.findMany({
            include: {
                applicant: {
                    select: { id: true, name: true, email: true, role: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });
        res.status(200).json({
            message: "All leave requests fetched successfully",
            data: leaves,
        });
    }
    catch (error) {
        console.error("Error fetching leave requests:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});
/**
 * PATCH /leave/:id/approve
 * Approve a pending leave request
 */
router.put("/:id/approve", authMiddleware, roleMiddleware([Role.HR, Role.MANAGER, Role.ADMIN]), async (req, res) => {
    try {
        const { id } = req.params;
        const leave = await prisma.leaveApplication.findUnique({
            where: { id: String(id) },
        });
        if (!leave) {
            return res.status(404).json({ message: "Leave request not found" });
        }
        if (leave.status !== LeaveStatus.PENDING) {
            return res
                .status(400)
                .json({ message: "Leave is not in pending state" });
        }
        // Get leave balance for this user
        const balance = await prisma.leaveBalance.findUnique({
            where: { userId: leave.applicantId },
        });
        if (!balance) {
            return res.status(404).json({ message: "Leave balance not found" });
        }
        if (balance.usedDays + leave.totalDays > balance.totalDays) {
            // Reject automatically
            const rejectedLeave = await prisma.leaveApplication.update({
                where: { id: String(id) },
                data: {
                    status: LeaveStatus.REJECTED,
                    //@ts-ignore
                    reviewedById: req.user.id,
                },
            });
            return res.status(400).json({
                message: "Insufficient leave balance — leave request rejected",
                rejectedLeave,
            });
        }
        // Run both updates in a single transaction
        const [updatedLeave, updatedBalance] = await prisma.$transaction([
            prisma.leaveApplication.update({
                where: { id: String(id) },
                data: {
                    status: LeaveStatus.APPROVED,
                    //@ts-ignore
                    reviewedById: req.user.id,
                },
            }),
            prisma.leaveBalance.update({
                where: { userId: leave.applicantId },
                data: { usedDays: { increment: leave.totalDays } },
            }),
        ]);
        const publishResult = await redisPublisher.publish("leave-status-changed", JSON.stringify({ leaveId: id }));
        console.log("📢 Redis publish result:", publishResult);
        res.status(200).json({
            message: "Leave approved successfully",
            updatedLeave,
            updatedBalance,
        });
    }
    catch (error) {
        console.error("Approve Leave Error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});
/**
 * PATCH /leave/:id/reject
 * Reject a pending leave request
 */
router.put("/:id/reject", authMiddleware, roleMiddleware([Role.HR, Role.MANAGER, Role.ADMIN]), async (req, res) => {
    try {
        const { id } = req.params;
        const leave = await prisma.leaveApplication.findUnique({
            where: { id: String(id) },
        });
        if (!leave)
            return res.status(404).json({ message: "Leave request not found" });
        if (leave.status !== LeaveStatus.PENDING)
            return res
                .status(400)
                .json({ message: "Leave is not in pending state" });
        const updatedLeave = await prisma.leaveApplication.update({
            where: { id: String(id) },
            data: {
                status: LeaveStatus.REJECTED,
                //@ts-ignore
                reviewedById: req.user.id,
            },
        });
        console.log("🔹 Approve/Reject route hit for leaveId:", id);
        const publishResult = await redisPublisher.publish("leave-status-changed", JSON.stringify({ leaveId: id }));
        console.log("📢 Redis publish result:", publishResult);
        res
            .status(200)
            .json({ message: "Leave rejected successfully", updatedLeave });
    }
    catch (error) {
        console.error("Reject Leave Error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});
export default router;
//# sourceMappingURL=hr-manager.routes.js.map