import nodemailer from "nodemailer";
//@ts-ignore
export const sendMail = async ({ to, subject, text, html }) => {
    const transporter = nodemailer.createTransport({
        service: "Gmail", // or SMTP config
        auth: {
            user: process.env.LEAVE_EMAIL,
            pass: process.env.LEAVE_EMAIL_PASS,
        },
    });
    return transporter.sendMail({
        from: `"Leave Management" <${process.env.MAIL_USER}>`,
        to,
        subject,
        text,
        html,
    });
};
//# sourceMappingURL=nodemailer.js.map