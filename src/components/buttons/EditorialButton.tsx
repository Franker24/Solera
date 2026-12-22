import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';

type BaseProps = {
  children: ReactNode;
  variant?: 'solid' | 'ghost';
  className?: string;
};

type ButtonProps = BaseProps &
  HTMLMotionProps<'button'> & {
    href?: undefined;
  };

type LinkProps = BaseProps &
  HTMLMotionProps<'a'> & {
    href: string;
  };

export function EditorialButton({
  children,
  variant = 'solid',
  className = '',
  href,
  ...rest
}: ButtonProps | LinkProps) {
  const classes = `solera-btn rounded-full ${variant === 'ghost' ? 'ghost' : ''} ${className}`.trim();

  if (href !== undefined) {
    return (
      <motion.a
        href={href}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.16 }}
        className={classes}
        {...(rest as HTMLMotionProps<'a'>)}
      >
        <span>{children}</span>
      </motion.a>
    );
  }

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.16 }}
      className={classes}
      {...(rest as HTMLMotionProps<'button'>)}
    >
      <span>{children}</span>
    </motion.button>
  );
}
