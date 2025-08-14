export const roleMiddleware = (allowedRoles) => {
    return (req, res, next) => {
        //@ts-ignore
        const user = req.user; // set in authMiddleware
        if (!user || !allowedRoles.includes(user.role)) {
            return res.status(403).json({ message: "Forbidden: Insufficient role" });
        }
        next();
    };
};
//# sourceMappingURL=role.middleware.js.map