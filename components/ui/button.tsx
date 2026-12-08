import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "group/btn relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap border-2 font-mono font-bold uppercase leading-none tracking-[0.1em] transition-[transform,background-color,color,border-color,box-shadow] duration-150 active:translate-y-[1px] disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        solid:
          "border-ink bg-highlight text-ink shadow-[3px_3px_0_var(--color-ink)] hover:-translate-y-px hover:shadow-[4px_4px_0_var(--color-ink)] active:shadow-[2px_2px_0_var(--color-ink)]",
        ink: "border-ink bg-ink text-paper shadow-[3px_3px_0_var(--color-indigo)] hover:-translate-y-px hover:border-indigo hover:bg-indigo hover:shadow-[4px_4px_0_var(--color-indigo)] active:shadow-[2px_2px_0_var(--color-indigo)]",
        outline: "border-ink/40 bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-paper",
        quiet: "border-transparent bg-transparent text-ink hover:underline",
        red: "border-ink bg-riso-red text-paper shadow-[3px_3px_0_var(--color-ink)] hover:-translate-y-px hover:bg-ink",
      },
      size: {
        sm: "px-3 py-1.5 text-[13px]",
        md: "px-4 py-2.5 text-[14px]",
        lg: "px-5 py-3 text-[13.5px]",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: { variant: "solid", size: "md" },
  },
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>["size"]>;

export function buttonStyles({
  variant = "solid",
  size = "md",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(buttonVariants({ variant, size }), className);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: boolean;
  children?: ReactNode;
};

export function Button({ variant = "solid", size = "md", className, asChild, ...props }: ButtonProps) {
  const Component = asChild ? Slot : "button";
  return <Component className={buttonStyles({ variant, size, className })} {...props} />;
}
