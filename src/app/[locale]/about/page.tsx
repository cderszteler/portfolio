import {redirect} from "next/navigation";

/** About now lives on the home page. Old links land on the right section. */
export default async function About({ params }:
{
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params;
  redirect(`/${locale}#about`)
}
