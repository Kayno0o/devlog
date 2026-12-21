import type { PageProps } from 'prunelle'
import { shareCard } from '@prunellejs/images/plugin'
import { Head } from 'prunelle'
import arch from '~icons/simple-icons/archlinux'
import arduino from '~icons/simple-icons/arduino'
import brave from '~icons/simple-icons/brave'
import claude from '~icons/simple-icons/claude'
import eslint from '~icons/simple-icons/eslint'
import fish from '~icons/simple-icons/fishshell'
import forgejo from '~icons/simple-icons/forgejo'
import github from '~icons/simple-icons/github'
import godot from '~icons/simple-icons/godotengine'
import plasma from '~icons/simple-icons/kdeplasma'
import manjaro from '~icons/simple-icons/manjaro'
import mcp from '~icons/simple-icons/modelcontextprotocol'
import nuxt from '~icons/simple-icons/nuxt'
import php from '~icons/simple-icons/php'
import processing from '~icons/simple-icons/processingfoundation'
import symfony from '~icons/simple-icons/symfony'
import tmux from '~icons/simple-icons/tmux'
import wayland from '~icons/simple-icons/wayland'
import egg from '~icons/tabler/egg-filled'
import mail from '~icons/tabler/mail'
import terminal from '~icons/tabler/terminal-2'
import { IconLink } from '../components/IconLink'
import { resolveLocale, richText, t } from '../i18n'

export const prerender = true

export default function AboutPage({ locals }: PageProps) {
  const locale = resolveLocale(locals.locale)

  return (
    <article class="mx-auto max-w-2xl">
      <Head>
        <title>{t(locale, 'about.title')}</title>
        <meta name="description" content={t(locale, 'about.description')} />
        <meta property="og:image" content={shareCard({ title: t(locale, 'about.title') })} />
      </Head>
      <h1 class="mb-10 border-b border-border pb-8 font-display text-4xl leading-tight font-semibold sm:text-5xl">
        {t(locale, 'about.title')}
      </h1>
      <div class="prose">
        <p>
          {richText(locale, 'about.intro', {
            godot: text => <IconLink href="https://godotengine.org" icon={godot}>{text}</IconLink>,
          })}
        </p>
        <h2>{t(locale, 'about.origins.title')}</h2>
        <p>
          {richText(locale, 'about.origins.arduino', {
            arduino: text => <IconLink href="https://www.arduino.cc" icon={arduino}>{text}</IconLink>,
            processing: text => <IconLink href="https://processing.org" icon={processing}>{text}</IconLink>,
          })}
        </p>
        <p>{t(locale, 'about.origins.school')}</p>
        <p>
          {richText(locale, 'about.origins.work', {
            dofus: text => <IconLink href="https://www.dofus.com" icon={egg}>{text}</IconLink>,
            nuxt: text => <IconLink href="https://nuxt.com" icon={nuxt}>{text}</IconLink>,
            symfony: text => <IconLink href="https://symfony.com" icon={symfony}>{text}</IconLink>,
          })}
        </p>
        <p>
          {richText(locale, 'about.origins.hosting', {
            forgejo: text => <IconLink href="https://forgejo.org" icon={forgejo}>{text}</IconLink>,
          })}
        </p>
        <h2>{t(locale, 'about.values.title')}</h2>
        <p>{t(locale, 'about.values.footprint')}</p>
        <p>
          {richText(locale, 'about.values.code', {
            eslint: text => <IconLink href="https://github.com/Kayno0o/eslint" icon={eslint}>{text}</IconLink>,
            antfu: text => <IconLink href="https://github.com/antfu/eslint-config" icon={github}>{text}</IconLink>,
            phpcs: text => <IconLink href="https://cs.symfony.com" icon={php}>{text}</IconLink>,
          })}
        </p>
        <h2>{t(locale, 'about.setup.title')}</h2>
        <p>
          {richText(locale, 'about.setup.claude', {
            claude: text => <IconLink href="https://claude.com/product/claude-code" icon={claude}>{text}</IconLink>,
            mcp: text => <IconLink href="https://modelcontextprotocol.io" icon={mcp}>{text}</IconLink>,
          })}
        </p>
        <ul>
          <li>
            {richText(locale, 'about.setup.os', {
              arch: text => <IconLink href="https://archlinux.org" icon={arch}>{text}</IconLink>,
              manjaro: text => <IconLink href="https://manjaro.org" icon={manjaro}>{text}</IconLink>,
            })}
          </li>
          <li>
            {richText(locale, 'about.setup.desktop', {
              plasma: text => <IconLink href="https://kde.org/plasma-desktop" icon={plasma}>{text}</IconLink>,
              wayland: text => <IconLink href="https://wayland.freedesktop.org" icon={wayland}>{text}</IconLink>,
            })}
          </li>
          <li>
            {richText(locale, 'about.setup.terminal', {
              fish: text => <IconLink href="https://fishshell.com" icon={fish}>{text}</IconLink>,
              kitty: text => <IconLink href="https://sw.kovidgoyal.net/kitty" icon={terminal}>{text}</IconLink>,
              tmux: text => <IconLink href="https://github.com/tmux/tmux" icon={tmux}>{text}</IconLink>,
            })}
          </li>
          <li>
            <IconLink href="https://brave.com" icon={brave}>Brave</IconLink>
          </li>
        </ul>
        <h2>{t(locale, 'about.contact.title')}</h2>
        <p>
          {richText(locale, 'about.contact.text', {
            repo: text => <IconLink href="https://github.com/Kayno0o/kayjs" icon={github}>{text}</IconLink>,
            mail: text => <IconLink href="mailto:contact@kaynooo.fr" icon={mail}>{text}</IconLink>,
          })}
        </p>
      </div>
    </article>
  )
}
