import {Container} from '@/components/Container'
import {Button} from "@/components/Button";
import initTranslations from "@/app/i18n";
import {ArrowLeftIcon} from "@heroicons/react/24/outline";

const i18nNamespaces = ['index'];

export default async function NotFound({ params }:
{
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params;
  const { t } = await initTranslations(locale, i18nNamespaces);

  return (
    <Container className="flex min-h-[86svh] flex-col items-center justify-center pt-28 text-center">
      <LostSign/>
      <h1 className="display mt-8 text-[clamp(2.6rem,7vw,4.5rem)] font-semibold leading-none">{t("notFound.title")}</h1>
      <p className="mt-5 max-w-md text-lg leading-relaxed text-ink/70">{t("notFound.description")}</p>
      <Button href={`/${locale}`} size="lg" className="mt-10">
        <ArrowLeftIcon className="h-4 w-4 stroke-2 transition-transform duration-500 ease-spring group-hover/button:-translate-x-1"/>
        {t("notFound.button")}
      </Button>
    </Container>
  )
}

/** A signpost whose boards point every which way, with "404" on the post. */
function LostSign() {
  return (
    <svg viewBox="0 0 320 240" aria-hidden="true" className="w-[min(80vw,22rem)] overflow-visible">
      <ellipse cx="160" cy="226" rx="120" ry="12" className="fill-leaf/20"/>
      <path d="M40 226c6-14 10-20 12-30M60 226c-2-12 0-18 6-26M260 226c2-12 6-18 12-26M282 226c-4-10-4-18-2-26M110 226c2-8 4-12 8-16M210 226c0-8-2-12-6-16" className="fill-none stroke-leaf" strokeWidth="4" strokeLinecap="round"/>
      <rect x="150" y="40" width="20" height="186" rx="4" className="fill-[#8a5a34]"/>
      <rect x="154" y="40" width="5" height="186" rx="2" className="fill-[#a8744a]"/>
      <g className="origin-[160px_70px] animate-[sign-swing_5s_ease-in-out_infinite]">
        <path d="M78 52h118l18 18-18 18H78Z" className="fill-[#c99258]"/>
        <path d="M78 52h118l18 18H78Z" className="fill-[#d6a46a]"/>
        <text x="138" y="77" textAnchor="middle" className="display fill-[#4a2f18] text-[22px] font-semibold">404</text>
      </g>
      <g className="origin-[160px_120px] animate-[sign-swing_6s_ease-in-out_-2s_infinite_reverse]">
        <path d="M242 104H124l-18 18 18 18h118Z" className="fill-[#b98450]"/>
        <path d="M242 104H124l-18 18h136Z" className="fill-[#c99258]"/>
        <text x="180" y="129" textAnchor="middle" className="fill-[#4a2f18] text-[18px] font-hand">???</text>
      </g>
      <g className="fill-bloom">
        <circle cx="96" cy="214" r="6"/><circle cx="232" cy="210" r="5"/><circle cx="250" cy="218" r="4"/>
      </g>
      <g className="fill-sun">
        <circle cx="96" cy="214" r="2.2"/><circle cx="232" cy="210" r="1.8"/><circle cx="250" cy="218" r="1.5"/>
      </g>
      <path d="M232 34c4-6 10-6 14 0 4-6 10-6 14 0" className="fill-none stroke-ink/60" strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  )
}
