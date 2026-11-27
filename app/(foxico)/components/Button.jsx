"use client";
import { forwardRef } from "react";

export const Button = forwardRef(function Button(
  { className = "", variant = "default", size = "default", asChild, ...props },
  ref
) {
  const cls = `fx-btn fx-v-${variant} fx-s-${size} ${className}`.trim();
  return <button ref={ref} className={cls} {...props} />;
});