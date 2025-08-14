import { Router } from "express";
import { Role } from "@prisma/client";
import bcrypt from "bcrypt";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { roleMiddleware } from "../middleware/role.middleware.js";
import prisma from "../config/prisma.js";
const router = Router();
// ADMIN can create HR/MANAGER
router.post("/create-staff", authMiddleware, roleMiddleware([Role.ADMIN]), async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (![Role.HR, Role.MANAGER].includes(role)) {
            return res
                .status(400)
                .json({ message: "Role must be HR or MANAGER for this endpoint" });
        }
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(409).json({ message: "Email already exists" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role,
                leaveBalance: {
                    create: {
                        totalDays: 22,
                        usedDays: 0,
                    },
                },
            },
        });
        res.status(201).json({ message: "Staff created", user: newUser });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
});
// HR can create EMPLOYEE
router.post("/create-employee", authMiddleware, roleMiddleware([Role.HR]), async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(409).json({ message: "Email already exists" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newEmployee = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: Role.EMPLOYEE,
                leaveBalance: {
                    create: {
                        totalDays: 22,
                        usedDays: 0,
                    },
                },
            },
        });
        res.status(201).json({ message: "Employee created", user: newEmployee });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
});
export default router;
//# sourceMappingURL=register.route.js.map