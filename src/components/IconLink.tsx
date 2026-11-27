import type { IconData } from '@kayjs/icons'
import type { KayChild } from '@kayjs/kay'
import { Icon } from '@kayjs/icons'

export function IconLink({ href, icon, image, children }: {
  href: string
  icon?: IconData | undefined
  image?: string | undefined
  children?: KayChild
}) {
  return (
    <a class="whitespace-nowrap" href={href}>
      {icon !== undefined && <Icon icon={icon} class="mr-1 inline-block align-[-0.125em]" />}
      {icon === undefined && image !== undefined && (
        <img src={image} width="16" height="16" alt="" class="mr-1 inline-block size-[1em] align-[-0.125em]" />
      )}
      {children}
    </a>
  )
}
