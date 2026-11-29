import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  passwordResetConfirmSchema,
  passwordResetRequestSchema,
  type PasswordResetConfirmFormData,
  type PasswordResetRequestFormData,
} from "@/schemas/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { userRepository } from "@/services/api";
import { ApiError } from "@/services/api-error";

interface Props {
  initialEmail: string;
  onBack: () => void;
}

type Step = "request" | "confirm" | "complete";

export function PasswordResetForm({ initialEmail, onBack }: Props) {
  const [step, setStep] = useState<Step>("request");
  const [formError, setFormError] = useState<string | null>(null);
  const [requestNotice, setRequestNotice] = useState<string | null>(null);
  const [email, setEmail] = useState(initialEmail);

  const {
    register: registerRequest,
    handleSubmit: handleRequestSubmit,
    reset: resetRequest,
    formState: { errors: requestErrors, isSubmitting: isRequestSubmitting },
  } = useForm<PasswordResetRequestFormData>({
    resolver: zodResolver(passwordResetRequestSchema),
    defaultValues: { email: initialEmail },
  });

  const {
    register: registerConfirm,
    handleSubmit: handleConfirmSubmit,
    reset: resetConfirm,
    formState: { errors: confirmErrors, isSubmitting: isConfirmSubmitting },
  } = useForm<PasswordResetConfirmFormData>({
    resolver: zodResolver(passwordResetConfirmSchema),
    defaultValues: { email: initialEmail, code: "", newPassword: "" },
  });

  const showConfirmStep = (requestedEmail: string) => {
    setEmail(requestedEmail);
    resetRequest({ email: requestedEmail });
    resetConfirm({ email: requestedEmail, code: "", newPassword: "" });
    setStep("confirm");
  };

  const requestCode = async ({ email: requestedEmail }: PasswordResetRequestFormData) => {
    setFormError(null);
    setRequestNotice(null);
    try {
      await userRepository.requestPasswordReset({ email: requestedEmail });
      showConfirmStep(requestedEmail);
    } catch (error) {
      if (error instanceof ApiError && error.code === "TIMEOUT") {
        setRequestNotice(
          "A solicitação excedeu o tempo de resposta e pode ter sido processada. Verifique seu e-mail; se o código não chegar, volte e tente novamente.",
        );
        showConfirmStep(requestedEmail);
        return;
      }

      setFormError(
        error instanceof ApiError
          ? error.firstErrorMessage()
          : "Não foi possível solicitar o código de recuperação.",
      );
    }
  };

  const confirmCode = async ({
    email: confirmedEmail,
    code,
    newPassword,
  }: PasswordResetConfirmFormData) => {
    setFormError(null);
    try {
      await userRepository.confirmPasswordReset({
        email: confirmedEmail,
        code,
        newPassword,
      });
      setStep("complete");
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.firstErrorMessage()
          : "Não foi possível alterar sua senha.",
      );
    }
  };

  if (step === "complete") {
    return (
      <div className="space-y-4">
        <Alert
          message="Senha alterada com sucesso. Você já pode entrar com sua nova senha."
          variant="success"
        />
        <Button type="button" fullWidth onClick={onBack}>
          Voltar para o login
        </Button>
      </div>
    );
  }

  if (step === "request") {
    return (
      <form
        onSubmit={handleRequestSubmit(requestCode)}
        className="space-y-4"
        noValidate
      >
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-neutral-900">
            Recuperar senha
          </h2>
          <p className="text-sm text-neutral-500">
            Enviaremos um código de confirmação para o e-mail informado.
          </p>
        </div>
        {formError && <Alert message={formError} />}
        <Input
          label="E-mail"
          type="email"
          placeholder="voce@exemplo.com"
          autoComplete="email"
          error={requestErrors.email?.message}
          {...registerRequest("email")}
        />
        <Button type="submit" loading={isRequestSubmitting} fullWidth>
          Enviar código
        </Button>
        <Button type="button" variant="ghost" fullWidth onClick={onBack}>
          Voltar para o login
        </Button>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleConfirmSubmit(confirmCode)}
      className="space-y-4"
      noValidate
    >
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-neutral-900">
          Definir nova senha
        </h2>
        <p className="text-sm text-neutral-500">
          Informe o código enviado para {email} e escolha uma nova senha.
        </p>
      </div>
      {formError && <Alert message={formError} />}
      <Alert
        message={
          requestNotice ??
          "Se o e-mail estiver cadastrado, você receberá um código em breve."
        }
        variant="info"
      />
      <input type="hidden" {...registerConfirm("email")} />
      <Input
        label="Código de confirmação"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        placeholder="000000"
        error={confirmErrors.code?.message}
        {...registerConfirm("code")}
      />
      <Input
        label="Nova senha"
        variant="password"
        autoComplete="new-password"
        placeholder="Mínimo 8 caracteres"
        error={confirmErrors.newPassword?.message}
        {...registerConfirm("newPassword")}
      />
      <Button type="submit" loading={isConfirmSubmitting} fullWidth>
        Alterar senha
      </Button>
      <Button
        type="button"
        variant="ghost"
        fullWidth
        onClick={() => {
          setFormError(null);
          setRequestNotice(null);
          resetRequest({ email });
          setStep("request");
        }}
      >
        Solicitar outro código ou alterar o e-mail
      </Button>
      <Button type="button" variant="ghost" fullWidth onClick={onBack}>
        Voltar para o login
      </Button>
    </form>
  );
}
