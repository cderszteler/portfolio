import {Bonsai} from "@/components/scene/Bonsai";
import React from "react";
import {Container} from "@/components/Container";
import {SectionHeading} from "@/components/home/SectionHeading";
import {PhotoStack} from "@/components/home/PhotoStack";
import {Interests} from "@/components/home/Interests";
import {interests, loc} from "@/data/cv";
import {Translation} from "@/app/i18n";
import image1 from '@/images/photos/image-1.jpg'
import image2 from '@/images/photos/image-2.jpg'
import image3 from '@/images/photos/image-3.jpg'
import image4 from '@/images/photos/image-4.jpg'
import image5 from '@/images/photos/image-5.jpg'

export function AboutSection({ t, locale }: { t: Translation, locale: string }) {
  const captions = t('about.captions', { returnObjects: true }) as string[]
  const paragraphs = t('about.paragraphs', { returnObjects: true }) as string[]
  const photos = [image5, image2, image4, image3, image1].map((src, i) => ({ src, caption: captions[i] ?? '' }))

  return (
    <section id="about" className="overflow-x-clip pt-28 sm:pt-36">
      <Bonsai label={t("about.water")}/>
      <Container>
        <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
          <div className="reveal order-last pt-4 lg:order-first lg:sticky lg:top-28">
            <PhotoStack photos={photos} hint={t('about.shuffle')}/>
          </div>
          <div>
            <SectionHeading kicker={t('about.kicker')} title={t('about.title')} color="bloom"/>
            <div className="mt-8 space-y-6 text-lg leading-relaxed text-ink/80">
              {paragraphs.map((paragraph, i) => (
                <p key={i} className="reveal">{paragraph}</p>
              ))}
            </div>
            <h3 className="mt-12 font-hand text-3xl text-ink/70">{t('about.interests')}</h3>
            <div className="reveal mt-4">
              <Interests items={interests.map((interest) => ({ id: interest.id, label: loc(interest.label, locale) }))}/>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
