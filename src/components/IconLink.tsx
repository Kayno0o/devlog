import type { IconData } from '@prunellejs/icons'
import type { PrunelleChild } from 'prunelle'
import { Icon } from '@prunellejs/icons'

export function IconLink({ href, icon, image, children }: {
  href: string
  icon?: IconData | undefined
  image?: string | undefined
  children?: PrunelleChild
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
