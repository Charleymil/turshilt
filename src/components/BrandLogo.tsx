import { greetingConfig } from '../config/greetingConfig'
import { SantaHat } from './SantaHat'

interface BrandLogoProps {
  variant?: 'dark' | 'light'
  className?: string
  width?: number
  height?: number
}

export function BrandLogo({
  variant = 'dark',
  className,
  width = 132,
  height = 56,
}: BrandLogoProps) {
  const { brand } = greetingConfig
  const src = variant === 'light' ? brand.logoLight : brand.logoDark

  return (
    <span className={`brand-logo ${className ?? ''}`.trim()}>
      <img src={src} alt={brand.logoAlt} width={width} height={height} />
      <SantaHat className="brand-logo-hat" />
    </span>
  )
}
