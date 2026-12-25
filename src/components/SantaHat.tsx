interface SantaHatProps {
  className?: string
}

export function SantaHat({ className }: SantaHatProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 84 64"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="40" cy="50" rx="30" ry="8.5" fill="#F4F7FB" />
      <path
        d="M16 46c6-22 22-36 40-38 8 8 14 20 16 34-12 4-28 6-44 6-5 0-9-.6-12-2z"
        fill="#C81E2A"
      />
      <path
        d="M22 44c8-16 20-27 34-30 5 6 9 15 11 26-10 3-24 5-36 5-4 0-7-.3-9-1z"
        fill="#E23A45"
      />
      <circle cx="62" cy="14" r="8.2" fill="#F7FAFC" />
      <circle cx="60.4" cy="12.2" r="2.4" fill="#FFFFFF" opacity="0.7" />
    </svg>
  )
}
