import { Router } from "express";
import prisma from "../config/prisma.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { roleMiddleware } from "../middleware/role.middleware.js";
import { Role, LeaveStatus } from "@prisma/client";
const router = Router();
/**
 * Helper to calculate total leave days
 */
const calculateTotalDays = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return { totalDays: diff, start, end };
};
/**
 * Apply for Leave
 */
router.post("/", authMiddleware, roleMiddleware([Role.EMPLOYEE]), async (req, res) => {
    try {
        const { leaveType, reason, startDate, endDate } = req.body;
        //@ts-ignore
        const user = req.user;
        const { totalDays, start, end } = calculateTotalDays(startDate, endDate);
        if (totalDays <= 0) {
            return res.status(400).json({ message: "Invalid leave dates" });
        }
        const balance = await prisma.leaveBalance.findUnique({
            where: { userId: user.id },
        });
        if (!balance) {
            return res.status(400).json({ message: "Leave balance not found" });
        }
        if (balance.usedDays + totalDays > balance.totalDays) {
            return res.status(400).json({ message: "Not enough leave balance" });
        }
        const leave = await prisma.leaveApplication.create({
            data: {
                applicantId: user.id,
                leaveType,
                reason,
                startDate: start,
                endDate: end,
                totalDays,
            },
        });
        res.status(201).json({ message: "Leave applied successfully", leave });
    }
    catch (error) {
        console.error("Apply Leave Error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});
/**
 * Get Own Leaves
 */
router.get("/", authMiddleware, roleMiddleware([Role.EMPLOYEE]), async (req, res) => {
    try {
        //@ts-ignore
        const user = req.user;
        const leaves = await prisma.leaveApplication.findMany({
            where: { applicantId: user.id },
            orderBy: { createdAt: "desc" },
        });
        res.status(200).json(leaves);
    }
    catch (error) {
        console.error("Get Leaves Error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});
/**
 * Get Leave Balance
 */
router.get("/balance", authMiddleware, roleMiddleware([Role.EMPLOYEE]), async (req, res) => {
    try {
        //@ts-ignore
        const user = req.user;
        const balance = await prisma.leaveBalance.findUnique({
            where: { userId: user.id },
        });
        if (!balance) {
            return res.status(404).json({ message: "Leave balance not found" });
        }
        res.status(200).json(balance);
    }
    catch (error) {
        console.error("Get Balance Error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});
/**
 * Update Leave (only if pending)
 */
router.put("/:id", authMiddleware, roleMiddleware([Role.EMPLOYEE]), async (req, res) => {
    try {
        const { id } = req.params;
        const { leaveType, reason, startDate, endDate } = req.body;
        //@ts-ignore
        const user = req.user;
        const leave = await prisma.leaveApplication.findFirst({
            where: { id: String(id), applicantId: user.id },
        });
        if (!leave) {
            return res.status(404).json({ message: "Leave not found" });
        }
        if (leave.status !== LeaveStatus.PENDING) {
            return res
                .status(400)
                .json({ message: "Cannot update a leave that is not pending" });
        }
        const { totalDays, start, end } = calculateTotalDays(startDate, endDate);
        if (totalDays <= 0) {
            return res.status(400).json({ message: "Invalid leave dates" });
        }
        // Check leave balance
        const balance = await prisma.leaveBalance.findUnique({
            where: { userId: user.id },
        });
        if (!balance) {
            return res.status(400).json({ message: "Leave balance not found" });
        }
        // Recalculate with excluding the current leave's days
        const usedWithoutCurrent = balance.usedDays - leave.totalDays;
        if (usedWithoutCurrent + totalDays > balance.totalDays) {
            return res.status(400).json({ message: "Not enough leave balance" });
        }
        const updatedLeave = await prisma.leaveApplication.update({
            where: { id: String(id) },
            data: {
                leaveType,
                reason,
                startDate: start,
                endDate: end,
                totalDays,
            },
        });
        res
            .status(200)
            .json({ message: "Leave updated successfully", leave: updatedLeave });
    }
    catch (error) {
        console.error("Update Leave Error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});
/**
 * Delete Leave (only if pending)
 */
router.delete("/:id", authMiddleware, roleMiddleware([Role.EMPLOYEE]), async (req, res) => {
    try {
        const { id } = req.params;
        //@ts-ignore
        const user = req.user;
        const leave = await prisma.leaveApplication.findFirst({
            where: { id: String(id), applicantId: user.id },
        });
        if (!leave) {
            return res.status(404).json({ message: "Leave not found" });
        }
        if (leave.status !== LeaveStatus.PENDING) {
            return res
                .status(400)
                .json({ message: "Cannot delete a leave that is not pending" });
        }
        await prisma.leaveApplication.delete({
            where: { id: String(id) },
        });
        res.status(200).json({ message: "Leave deleted successfully" });
    }
    catch (error) {
        console.error("Delete Leave Error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});
export default router;
//# sourceMappingURL=employee.routes.js.map