import clsx from "clsx";
import { forwardRef, useId, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label: string;
  error?: string;
  hint?: string;
  iconLeft?: React.ReactNode;
  variant?: "default" | "password";
}

export const Input = forwardRef<HTMLInputElement, Props>(
  (
    {
      label,
      error,
      hint,
      iconLeft,
      className,
      id,
      type = "text",
      variant = "default",
      ...rest
    },
    ref,
  ) => {
    const reactId = useId();
    const inputId = id ?? reactId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;
    const isPassword = variant === "password" || type === "password";
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const inputType =
      isPassword && !isPasswordVisible ? "password" : isPassword ? "text" : type;

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block text-[13px] font-medium text-neutral-700"
        >
          {label}
        </label>

        <div className="relative">
          {iconLeft && (
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400">
              {iconLeft}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            className={clsx(
              // min-h 48px + text 16px = sem zoom no iOS, alvo confortável
              "w-full min-h-[48px] px-4 text-base rounded-2xl border bg-white",
              "placeholder:text-neutral-400 transition-all disabled:bg-neutral-50 disabled:text-neutral-500 disabled:cursor-not-allowed",
              "focus:outline-none focus:ring-4",
              iconLeft && "pl-11",
              isPassword && "pr-12",
              error
                ? "border-red-300 focus:ring-red-100 focus:border-red-400"
                : "border-neutral-200 focus:ring-primary-100 focus:border-primary-400",
              className,
            )}
            type={inputType}
            {...rest}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setIsPasswordVisible((visible) => !visible)}
              aria-label={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
              aria-pressed={isPasswordVisible}
              disabled={rest.disabled}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-neutral-400 transition-colors hover:text-neutral-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPasswordVisible ? (
                <EyeOff aria-hidden="true" size={18} />
              ) : (
                <Eye aria-hidden="true" size={18} />
              )}
            </button>
          )}
        </div>

        {error ? (
          <p id={errorId} className="text-xs text-red-600 pl-1">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-xs text-neutral-500 pl-1">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = "Input";
