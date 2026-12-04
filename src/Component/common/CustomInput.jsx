import React from "react";
import { useField } from "formik";

const CustomInput = ({
  label,
  className = "",
  helperText,
  id,
  ...props
}) => {
  const [field, meta] = useField(props);
  const isFileInput = props.type === "file";
  const hasError = meta.touched && meta.error;
  const inputId = id || props.name;
  const describedBy = hasError
    ? `${inputId}-error`
    : helperText
      ? `${inputId}-help`
      : undefined;

  return (
    <div className="mb-4">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 flex items-center gap-1 text-sm font-semibold text-slate-700"
        >
          {label}
          {props.required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <input
        id={inputId}
        {...field}
        {...props}
        value={isFileInput ? undefined : field.value ?? ""}
        onChange={(event) => {
          field.onChange(event);
          props.onChange?.(event);
        }}
        aria-invalid={hasError ? "true" : undefined}
        aria-describedby={describedBy}
        className={`h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-500 ${
          hasError
            ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/10"
            : "border-slate-300 hover:border-slate-400"
        } ${className}`}
      />

      {hasError ? (
        <p id={`${inputId}-error`} className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
          {meta.error}
        </p>
      ) : (
        helperText && <p id={`${inputId}-help`} className="mt-1.5 text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  );
};

export default CustomInput;
