import type { ComponentPropsWithoutRef } from 'react'
import './game-cover.css'

export default function GameCover({
  className,
  ...props
}: ComponentPropsWithoutRef<'img'>): React.JSX.Element {
  return <img {...props} className={className ? `sd-game-cover ${className}` : 'sd-game-cover'} />
}
