import {redirect} from "next/navigation";

/** Projects now lives on the home page. Old links land on the right section. */
export default async function Projects({ params }:
{
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params;
  redirect(`/${locale}#projects`)
}
