import { Icon } from '@prunellejs/icons'
import astro from '~icons/simple-icons/astro'
import next from '~icons/simple-icons/nextdotjs'
import nuxt from '~icons/simple-icons/nuxt'
import solid from '~icons/simple-icons/solid'
import svelte from '~icons/simple-icons/svelte'
import { frameworkOf } from '../frameworks'

export function FrameworkLogo({ label }: { label: string }) {
  const logo = frameworkOf(label)
  if (logo === 'kay')
    return <img class="size-4" src="/kay-logo.svg" width="16" height="16" alt="" />
  if (logo === 'svelte')
    return <Icon icon={svelte} class="size-4 shrink-0" />
  if (logo === 'solid')
    return <Icon icon={solid} class="size-4 shrink-0" />
  if (logo === 'astro')
    return <Icon icon={astro} class="size-4 shrink-0" />
  if (logo === 'next')
    return <Icon icon={next} class="size-4 shrink-0" />
  if (logo === 'nuxt')
    return <Icon icon={nuxt} class="size-4 shrink-0" />
  return null
}
