import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/utils';

/**
 * the external design reference pill buttons.
 * `default` uses primary accent fill; `ink` is high-contrast monochrome ink;
 * `outline` is hairline secondary; `ghost` for toolbars; `link` for inline links.
 */
const buttonVariants = cva(
  "group/button relative inline-flex min-w-0 max-w-full shrink-0 items-center justify-center rounded-xs border border-transparent bg-clip-padding font-medium tracking-[-0.01em] whitespace-normal select-none outline-hidden transition-[transform,translate,scale,rotate,background-color,border-color,box-shadow,color,opacity] duration-200 ease-trace focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-ring active:scale-[.97] disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45 aria-invalid:border-destructive aria-invalid:outline-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [overflow-wrap:anywhere]",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow-[0_1px_2px_var(--theme-shadow-soft),0_8px_22px_var(--theme-accent-shadow),inset_0_1px_rgb(255_255_255/0.18)] hover:bg-[color-mix(in_srgb,var(--theme-accent)_88%,var(--theme-ink))] dark:hover:bg-[color-mix(in_srgb,var(--theme-accent)_86%,white)]',
        ink: 'bg-foreground text-background shadow-[0_1px_2px_var(--theme-shadow-soft),0_8px_22px_var(--theme-shadow)] hover:bg-[color-mix(in_srgb,var(--theme-ink)_86%,var(--theme-paper))]',
        outline:
          'border-line-strong bg-surface-solid text-foreground shadow-[0_1px_2px_var(--theme-shadow-soft)] hover:border-[color-mix(in_srgb,var(--theme-ink)_28%,transparent)] hover:bg-surface-raised aria-expanded:bg-muted',
        secondary:
          'bg-[color-mix(in_srgb,var(--theme-ink)_6%,transparent)] text-foreground hover:bg-[color-mix(in_srgb,var(--theme-ink)_10%,transparent)] aria-expanded:bg-[color-mix(in_srgb,var(--theme-ink)_10%,transparent)]',
        ghost:
          'text-ink-soft hover:bg-[color-mix(in_srgb,var(--theme-ink)_6%,transparent)] hover:text-foreground aria-expanded:bg-[color-mix(in_srgb,var(--theme-ink)_6%,transparent)] aria-expanded:text-foreground',
        destructive:
          'bg-[color-mix(in_srgb,var(--theme-destructive)_12%,transparent)] text-destructive hover:bg-[color-mix(in_srgb,var(--theme-destructive)_18%,transparent)] focus-visible:outline-destructive',
        link: 'rounded-xs px-0 text-primary-text underline-offset-4 hover:underline active:scale-100',
      },
      size: {
        default:
          'h-9 gap-2 px-3.5 text-[13px] has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3',
        xs: "h-7 gap-1 px-2.5 text-[11.5px] has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-3 text-[12.5px] has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: 'h-10 gap-2 px-4 text-[13.5px] has-data-[icon=inline-end]:pr-3.5 has-data-[icon=inline-start]:pl-3.5',
        icon: 'size-9',
        'icon-xs': "size-7 [&_svg:not([class*='size-'])]:size-3",
        'icon-sm': 'size-8',
        'icon-lg': 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : 'button';

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
