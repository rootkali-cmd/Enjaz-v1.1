import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function Field({ label, className = "", ...props }: FieldProps) {
  return (
    <label className="grid gap-1.5 text-sm font-medium text-slate-700">
      <span>{label}</span>
      <input
        className={`h-10 rounded-md border border-line bg-white px-3 text-sm text-ink outline-none transition focus:border-clinic-600 focus:ring-2 focus:ring-clinic-100 ${className}`}
        {...props}
      />
    </label>
  );
}

export function SelectField({
  label,
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium text-slate-700">
      <span>{label}</span>
      <select
        className={`h-10 rounded-md border border-line bg-white px-3 text-sm text-ink outline-none transition focus:border-clinic-600 focus:ring-2 focus:ring-clinic-100 ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function TextareaField({
  label,
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium text-slate-700">
      <span>{label}</span>
      <textarea
        className={`min-h-24 rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-clinic-600 focus:ring-2 focus:ring-clinic-100 ${className}`}
        {...props}
      />
    </label>
  );
}

