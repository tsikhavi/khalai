import {setRequestLocale, getTranslations} from 'next-intl/server';

import {Hero} from '@/components/studio/Hero';
import {ManifestoSection} from '@/components/studio/ManifestoSection';
import {ServicesGrid} from '@/components/studio/ServicesGrid';
import {SelectedWork} from '@/components/studio/SelectedWork';
import {JournalPreview} from '@/components/studio/JournalPreview';
import {ContactCTA} from '@/components/studio/ContactCTA';
import {StatsStrip} from '@/components/studio/StatsStrip';
import {CapabilitiesGrid} from '@/components/studio/CapabilitiesGrid';
import {StackCloud} from '@/components/studio/StackCloud';
import {ValuesGrid} from '@/components/studio/ValuesGrid';
import {MarketingSection} from '@/components/studio/MarketingSection';

import {LandingStage} from './LandingStage';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Meta'});
  return {title: t('title'), description: t('description')};
}

export default async function StudioLandingPage({params}: Props) {
  await new Promise((r) => setTimeout(r, 2000));

  const {locale} = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Story');

  const dict = {
    a11y: {
      logo: t('a11y.logo'),
    },
    reveal: {
      index: t('reveal.index'),
      title: t('reveal.title'),
      body: t('reveal.body'),
      meta: t('reveal.meta'),
      subtitle: t('reveal.subtitle'),
    },
    rotate: {
      index: t('rotate.index'),
      title: t('rotate.title'),
      body: t('rotate.body'),
      meta: t('rotate.meta'),
    },
    draw: {
      index: t('draw.index'),
      title: t('draw.title'),
      body: t('draw.body'),
      meta: t('draw.meta'),
    },
    type: {
      index: t('type.index'),
      title: t('type.title'),
      body: t('type.body'),
      meta: t('type.meta'),
      sentence: t('type.sentence'),
      swatch: t('type.swatch'),
    },
    driftA: {
      index: t('driftA.index'),
      title: t('driftA.title'),
      body: t('driftA.body'),
      meta: t('driftA.meta'),
      filename: t('driftA.filename'),
    },
    driftB: {
      index: t('driftB.index'),
      title: t('driftB.title'),
      body: t('driftB.body'),
      meta: t('driftB.meta'),
      wordmarkSuffix: t('driftB.wordmarkSuffix'),
      location: t('driftB.location'),
      madeByHand: t('driftB.madeByHand'),
    },
  } as const;

  return (
    <>
      <Hero />

      <StatsStrip
        stats={[
          {key: 'projects', value: '32+'},
          {key: 'uptime', value: '99.95%'},
          {key: 'clients', value: '25+'},
          {key: 'countries', value: '4'},
        ]}
      />

      <CapabilitiesGrid
        capabilities={[
          {key: 'cloud', icon: '☁️'},
          {key: 'cicd', icon: '🔁'},
          {key: 'kubernetes', icon: '⎈'},
          {key: 'observability', icon: '📊'},
          {key: 'security', icon: '🔐'},
          {key: 'blockchain', icon: '⛓️'},
        ]}
      />

      <ManifestoSection />

      {/* Scroll-reveal sequence — no fixed chrome, no fullscreen pinning */}
      <LandingStage dict={dict} />

      <StackCloud
        groups={[
          {group: 'cloud', items: ['AWS', 'GCP', 'Azure', 'Hetzner']},
          {
            group: 'containers',
            items: ['Docker', 'Kubernetes', 'k3s', 'Podman'],
          },
          {group: 'iac', items: ['Terraform', 'Ansible', 'Pulumi']},
          {group: 'cicd', items: ['GitHub Actions', 'GitLab CI', 'ArgoCD']},
          {
            group: 'backend',
            items: ['Node.js', 'NestJS', 'Python', 'FastAPI', 'Django'],
          },
          {
            group: 'frontend',
            items: ['React', 'Next.js', 'Tailwind', 'TypeScript'],
          },
          {group: 'data', items: ['Postgres', 'Redis', 'TimescaleDB', 'Kafka']},
          {
            group: 'blockchain',
            items: ['Solidity', 'Foundry', 'Hardhat', 'Hyperledger'],
          },
          {
            group: 'obs',
            items: ['Prometheus', 'Grafana', 'Loki', 'OpenTelemetry'],
          },
        ]}
      />

      <ServicesGrid />
      <MarketingSection />

      <ValuesGrid
        values={[
          {key: 'craft', icon: '🛠️'},
          {key: 'speed', icon: '⚡'},
          {key: 'clarity', icon: '🔍'},
          {key: 'ownership', icon: '🤝'},
        ]}
      />

      <SelectedWork />

      <JournalPreview locale={locale} />

      <ContactCTA />
    </>
  );
}