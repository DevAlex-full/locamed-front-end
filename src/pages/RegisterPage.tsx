import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Heart, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';
import { getApiErrorMessage } from '@/shared/api/client';
import {
  registerCompany,
  registrationSchema,
  toRegisterPayload,
  type RegistrationFormValues,
} from '@/modules/auth/api/registration';

// =============================================================================
// RegisterPage — Cadastro público de empresa + primeiro administrador
// =============================================================================
//
// Envia POST /auth/register. Nenhum tenant ou papel é enviado pelo cliente:
// o servidor cria a empresa e define o usuário como "admin".
// =============================================================================

interface FieldProps {
  label:      string
  error?:     string
  children:   ReactNode
  hint?:      string
}

function Field({ label, error, children, hint }: FieldProps) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-brand-slate uppercase tracking-wider">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-[11px] text-brand-slate/70">{hint}</p>}
      {error && <p className="text-[11px] text-destructive font-medium">{error}</p>}
    </div>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    resolver:      zodResolver(registrationSchema),
    defaultValues: {
      companyName:     '',
      companyDocument: '',
      companyEmail:    '',
      userName:        '',
      email:           '',
      password:        '',
      confirmPassword: '',
      phone:           '',
    },
  });

  const onSubmit = async (values: RegistrationFormValues) => {
    setServerError(null);
    try {
      const result = await registerCompany(toRegisterPayload(values));
      setRegisteredEmail(result.email);
      toast.success('Cadastro realizado com sucesso.');
    } catch (error) {
      setServerError(getApiErrorMessage(error));
    }
  };

  if (registeredEmail) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-brand-background p-6 font-sans">
        <Card className="w-full max-w-md border-slate-200 shadow-premium-lg">
          <CardContent className="p-8 text-center space-y-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-emerald-50 border border-emerald-200">
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold text-brand-navy tracking-tight">Conta criada</h1>
              <p className="text-sm text-brand-slate">
                Sua empresa e o usuário administrador foram cadastrados. Use{' '}
                <span className="font-semibold text-brand-navy">{registeredEmail}</span> para entrar.
              </p>
            </div>
            <Button
              variant="primary"
              className="w-full py-6 text-sm"
              onClick={() => { navigate('/login'); }}
            >
              Ir para o login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-brand-background p-6 font-sans">
      {/* Brand Header */}
      <div className="flex flex-col items-center mb-10 space-y-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-md bg-brand-navy shadow-premium mb-2">
          <Heart className="h-6 w-6 text-white" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-semibold text-brand-navy tracking-tight">Poltronas Med</h2>
          <p className="text-[10px] text-brand-slate uppercase tracking-widest font-medium">Luxury Medical SaaS</p>
        </div>
      </div>

      <Card className="w-full max-w-md border-slate-200 shadow-premium-lg">
        <CardContent className="p-8 pt-6">
          <div className="text-center mb-8 space-y-2">
            <h1 className="text-2xl font-semibold text-brand-navy tracking-tight">Crie sua conta</h1>
            <p className="text-sm text-brand-slate">Comece a gerir suas poltronas com precisão e elegância.</p>
          </div>

          <form className="space-y-5" onSubmit={(event) => { void handleSubmit(onSubmit)(event); }} noValidate>
            {serverError && (
              <div className="flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-3">
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-destructive" />
                <p className="text-xs text-destructive font-medium">{serverError}</p>
              </div>
            )}

            <Field label="Nome da Empresa" error={errors.companyName?.message}>
              <Input type="text" placeholder="Ex: Clínica Santa Vida" {...register('companyName')} />
            </Field>

            <Field
              label="CPF ou CNPJ da Empresa"
              error={errors.companyDocument?.message}
              hint="Apenas números ou com máscara"
            >
              <Input type="text" inputMode="numeric" placeholder="00.000.000/0000-00" {...register('companyDocument')} />
            </Field>

            <Field label="E-mail da Empresa (opcional)" error={errors.companyEmail?.message}>
              <Input type="email" placeholder="contato@empresa.com" {...register('companyEmail')} />
            </Field>

            <Field label="Seu Nome Completo" error={errors.userName?.message}>
              <Input type="text" placeholder="Ex: Dr. Alex Bueno" {...register('userName')} />
            </Field>

            <Field label="E-mail de Acesso" error={errors.email?.message}>
              <Input type="email" placeholder="nome@empresa.com" {...register('email')} />
            </Field>

            <Field label="Telefone (opcional)" error={errors.phone?.message}>
              <Input type="tel" placeholder="(11) 99999-9999" {...register('phone')} />
            </Field>

            <Field label="Senha de Acesso" error={errors.password?.message} hint="8 a 72 caracteres, com letras e números">
              <Input type="password" placeholder="••••••••" autoComplete="new-password" {...register('password')} />
            </Field>

            <Field label="Confirme a Senha" error={errors.confirmPassword?.message}>
              <Input type="password" placeholder="••••••••" autoComplete="new-password" {...register('confirmPassword')} />
            </Field>

            <Button type="submit" variant="primary" className="w-full py-6 text-sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Cadastrando...
                </span>
              ) : (
                'Finalizar Cadastro'
              )}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <p className="text-sm text-brand-slate">
              Já possui conta?{' '}
              <Link to="/login" className="text-brand-blue font-semibold hover:text-brand-navy transition-colors">
                Faça Login
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
