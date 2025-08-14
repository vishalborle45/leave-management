import express from "express";
import RegisterRoute from "./routes/register.route.js";
import UserRutes from "./routes/user.routes.js";
import Employeeroutes from "./routes/employee.routes.js";
import HrManagerRoute from "./routes/hr-manager.routes.js";
import AnalyticsRoute from "./routes/analytics.route.js";
import cors from "cors";
import "dotenv/config";
import "./subscriber/leave.subscriber.js";
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/register", RegisterRoute);
app.use("/api/hr-manager", HrManagerRoute);
app.use("/api/analytics", AnalyticsRoute);
app.use("/api/user", UserRutes);
app.use("/api/employee", Employeeroutes);
app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
});
//# sourceMappingURL=index.js.map