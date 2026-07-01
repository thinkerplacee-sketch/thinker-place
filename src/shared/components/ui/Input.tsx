import React, { forwardRef } from "react";
import { cn } from "../../../lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, ...props }, ref) => {
    return (
      <div className="relative group w-full">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors z-10">
            {icon}
          </div>
        )}
        <input
          className={cn(
            "w-full bg-white/40 backdrop-blur-md border border-slate-200/60 rounded-2xl px-4 pt-6 pb-2 text-sm text-slate-900 outline-none transition-all duration-300 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.02)]",
            "hover:bg-white/60 hover:border-slate-300/80",
            "focus:bg-white focus:border-primary-400 focus:shadow-[0_8px_32px_rgba(59,130,246,0.1)] focus:ring-4 focus:ring-primary-500/10",
            icon ? "pl-11" : "",
            className
          )}
          ref={ref}
          placeholder=" "
          {...props}
        />
        <label
          className={cn(
            "absolute text-sm text-slate-400 transition-all duration-300 pointer-events-none",
            icon ? "left-11" : "left-4",
            "top-4 -translate-y-1/2 scale-100 origin-left",
            // Floating state logic (peer placeholder-shown equivalent handled by input focus/not empty)
            "group-focus-within:top-3 group-focus-within:text-[10px] group-focus-within:text-primary-600 group-focus-within:font-semibold tracking-wide uppercase",
            props.value ? "top-3 text-[10px] font-semibold text-slate-500" : ""
          )}
        >
          {label}
        </label>
        {error && (
          <p className="absolute -bottom-5 left-2 text-[10px] font-medium text-rose-500">
            {error}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";
