import { z } from 'zod';

// API'deki FluentValidation kurallarıyla aynı
export const emailSchema = z.string().trim().min(1, 'E-posta zorunludur.').email('Geçerli bir e-posta adresi girin.');

export const passwordSchema = z
  .string()
  .min(8, 'Şifre en az 8 karakter olmalıdır.')
  .regex(/[A-Z]/, 'Şifre en az bir büyük harf içermelidir.')
  .regex(/[a-z]/, 'Şifre en az bir küçük harf içermelidir.')
  .regex(/[0-9]/, 'Şifre en az bir rakam içermelidir.');

export const phoneSchema = z
  .string()
  .trim()
  .refine((v) => /^(90|0)?5\d{9}$/.test(v.replace(/\D/g, '')), 'Geçerli bir cep telefonu girin (05xx xxx xx xx).');
