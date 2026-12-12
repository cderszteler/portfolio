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
    <Container className="flex min-h-[80svh] flex-col items-center justify-center pt-28 text-center">
      <p aria-hidden="true" className="glass-text select-none text-[clamp(9rem,34vw,22rem)] font-bold leading-none tracking-[-0.06em]">
        404
      </p>
      <h1 className="mt-2 text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">{t("notFound.title")}</h1>
      <p className="mt-4 max-w-md text-lg text-ink/70 dark:text-white/70">{t("notFound.description")}</p>
      <Button href={`/${locale}`} size="lg" className="group mt-10">
        <ArrowLeftIcon className="h-4 w-4 stroke-2 transition-transform duration-500 ease-spring group-hover:-translate-x-1"/>
        {t("notFound.button")}
      </Button>
    </Container>
  )
}
