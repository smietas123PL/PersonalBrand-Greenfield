import type { MouseEventHandler, ReactNode } from 'react';

type Common = {
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  className?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
};
type LinkProps = Common & { href: string; disabled?: never; type?: never; name?: never; value?: never; onClick?: never };
type ActionProps = Common & {
  href?: never;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  name?: string;
  value?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
};

/** Navigation is a real anchor; actions are native buttons. */
export function Button(props: LinkProps | ActionProps) {
  const { children, variant = 'primary', className = '' } = props;
  const classes = ['ui-button', 'ui-button--' + variant, className].filter(Boolean).join(' ');
  const label = props['aria-label'];
  const description = props['aria-describedby'];
  if (props.href !== undefined) {
    return <a className={classes} href={props.href} aria-label={label} aria-describedby={description}>{children}</a>;
  }
  return <button className={classes} type={props.type ?? 'button'} disabled={props.disabled}
    name={props.name} value={props.value} onClick={props.onClick} aria-label={label} aria-describedby={description}>{children}</button>;
}
