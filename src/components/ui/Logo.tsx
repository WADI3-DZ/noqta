export function Logo({ size = 36, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      aria-label="شعار نقطة"
      className={className}
    >
      <rect width="512" height="512" rx="118" fill="#0F6B5B" />
      <rect x="112" y="104" width="288" height="304" rx="46" fill="#F8F6F1" />
      <rect x="158" y="176" width="160" height="22" rx="11" fill="#0F6B5B" fillOpacity="0.18" />
      <rect x="158" y="226" width="196" height="22" rx="11" fill="#0F6B5B" fillOpacity="0.18" />
      <rect x="158" y="276" width="128" height="22" rx="11" fill="#0F6B5B" fillOpacity="0.18" />
      <rect x="348" y="128" width="10" height="256" rx="5" fill="#0F6B5B" fillOpacity="0.14" />
      <circle cx="298" cy="316" r="52" fill="#C27A1E" />
      <circle cx="282" cy="300" r="14" fill="#FDF3E3" fillOpacity="0.45" />
    </svg>
  )
}
