// SVG copied from the source (phone icon used in the "message sent" notice).
import type { SVGProps } from "react";

export function PhoneIcon({ size = 24, ...rest }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      <path d="M6.5 3.5 9 8l-2 2c1 2.4 2.6 4 5 5l2-2 4.5 2.5-1 3.5c-8-.5-13.5-6-14-14Z" />
    </svg>
  );
}
