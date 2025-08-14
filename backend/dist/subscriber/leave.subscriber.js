import { redisSubscriber } from "../config/redis.js";
import { sendMail } from "../config/nodemailer.js";
import prisma from "../config/prisma.js";
redisSubscriber.subscribe("leave-status-changed", (err, count) => {
    if (err) {
        console.error("❌ Failed to subscribe", err);
        return;
    }
    console.log(`📡 Subscribed to leave-status-changed (${count} total subs)`);
});
redisSubscriber.on("message", async (channel, message) => {
    console.log(`Message received on ${channel}:`, message);
    if (channel === "leave-status-changed") {
        const { leaveId } = JSON.parse(message);
        const leave = await prisma.leaveApplication.findUnique({
            where: { id: leaveId },
            include: { applicant: true, reviewedBy: true },
        });
        if (!leave)
            return;
        const reviewerRole = leave.reviewedBy?.role || "HR/Manager";
        const statusText = leave.status.toLowerCase();
        await sendMail({
            to: leave.applicant.email,
            subject: `Your leave request has been ${statusText}`,
            text: `Hello ${leave.applicant.name},\nYour leave request has been ${statusText} by ${reviewerRole}.`,
            html: `
        <p>Hello ${leave.applicant.name},</p>
        <p>Your leave request from ${leave.startDate.toDateString()} to ${leave.endDate.toDateString()} 
        has been <b>${statusText}</b> by ${reviewerRole} (${leave.reviewedBy?.name || ""}).</p>
        <p>Reason: ${leave.reason}</p>
        <p>Regards,<br>Leave Management</p>
      `,
        });
        console.log("✅ Email sent to", leave.applicant.email);
    }
});
//# sourceMappingURL=leave.subscriber.js.map