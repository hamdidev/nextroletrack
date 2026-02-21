import postmark from "postmark";

type SendEmailArgs = {
  to: string;
  subject: string;
  text?: string;
  html?: string;
};

const getClient = () => {
  const token = process.env.POSTMARK_SERVER_TOKEN;
  if (!token) {
    throw new Error("POSTMARK_SERVER_TOKEN is not set");
  }
  return new postmark.ServerClient(token);
};

export const sendEmail = async ({ to, subject, text, html }: SendEmailArgs) => {
  const from = process.env.POSTMARK_FROM_EMAIL;
  if (!from) {
    throw new Error("POSTMARK_FROM_EMAIL is not set");
  }

  const client = getClient();
  await client.sendEmail({
    From: from,
    To: to,
    Subject: subject,
    TextBody: text,
    HtmlBody: html,
  });
};
