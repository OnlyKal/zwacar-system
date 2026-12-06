/**
 * Logo SengaCar (images générées par `npm run brand` côté serveur à partir du logo officiel).
 *  - <Logo />            logo complet (voiture + SENGACAR), version claire pour fonds sombres
 *  - <Logo variant="dark" />  version sombre pour fonds clairs
 *  - <LogoIcon />        icône carrée (voiture sur fond doré)
 */
export default function Logo({ variant = 'light', height = 34, className = 'brand-logo', style }) {
  return <img src={`/brand/logo-${variant}.png`} alt="SengaCar" height={height} style={{ height, width: 'auto', ...style }} className={className} draggable="false" />
}

export function LogoIcon({ size = 56, className = '', style }) {
  return <img src="/icon-512.png" alt="SengaCar" width={size} height={size} className={className} style={{ borderRadius: 6, ...style }} draggable="false" />
}
