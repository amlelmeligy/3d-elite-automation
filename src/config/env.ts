import 'dotenv/config';

function req(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var ${name} – copy .env.example to .env and fill it in`);
  return v;
}

export const env = {
  landingUrl: req('LANDING_URL'),
  websiteUrl: req('WEBSITE_URL'),
  dashboardUrl: req('DASHBOARD_URL'),
  apiUrl: req('API_URL'),
  employee: { phone: () => req('EMPLOYEE_PHONE'), password: () => req('EMPLOYEE_PASSWORD') },
  admin: { email: () => req('ADMIN_EMAIL'), password: () => req('ADMIN_PASSWORD') },
  allowWrite: process.env.ALLOW_WRITE === '1',
};

export const AUTH = {
  employee: '.auth/employee.json',
  admin: '.auth/admin.json',
};
