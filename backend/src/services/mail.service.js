const nodemailer = require('nodemailer');

let cachedTransporter = null;

function getTransporter() {
    const host = process.env.SMTP_HOST;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !user || !pass) return null;
    if (cachedTransporter) return cachedTransporter;

    cachedTransporter = nodemailer.createTransport({
        host,
        port: Number(process.env.SMTP_PORT || 587),
        secure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true',
        auth: { user, pass }
    });

    return cachedTransporter;
}

async function sendPasswordResetCode({ to, name, code }) {
    const appName = process.env.APP_NAME || 'AI Stylist';
    const from = process.env.SMTP_FROM || `"${appName}" <${process.env.SMTP_USER || 'no-reply@ai-stylist.local'}>`;
    const transporter = getTransporter();
    const greetingName = name || 'bạn';

    if (!transporter) {
        console.log(`[DEV PASSWORD RESET] Email: ${to} | Code: ${code}`);
        return { delivered: false, devMode: true };
    }

    await transporter.sendMail({
        from,
        to,
        subject: `Mã đặt lại mật khẩu ${appName}`,
        text: [
            `Xin chào ${greetingName},`,
            '',
            `Mã xác nhận đặt lại mật khẩu của bạn là: ${code}`,
            'Mã này có hiệu lực trong 15 phút.',
            '',
            'Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.'
        ].join('\n'),
        html: `
            <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111827">
                <h2 style="margin:0 0 12px">Đặt lại mật khẩu ${appName}</h2>
                <p>Xin chào ${greetingName},</p>
                <p>Mã xác nhận của bạn là:</p>
                <div style="display:inline-block;padding:14px 22px;border-radius:14px;background:#111827;color:#fff;font-size:28px;font-weight:800;letter-spacing:6px">${code}</div>
                <p>Mã này có hiệu lực trong <b>15 phút</b>.</p>
                <p style="color:#6b7280">Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.</p>
            </div>
        `
    });

    return { delivered: true, devMode: false };
}

module.exports = {
    sendPasswordResetCode
};
