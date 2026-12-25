import { Tx } from '@/i18n/translated';

export function AboutIntro() {
  return (
    <section className='space-y-3'>
      <h1 className='font-heading text-5xl text-[var(--color-text-strong)]'><Tx>About Happy Healthy Human</Tx></h1>
      <p className='max-w-3xl text-[var(--color-muted)]'>
        <Tx>Happy Healthy Human is built for self-awareness, not self-labeling. It gives you quiet structure to reflect, notice patterns, and choose intentional next steps.</Tx>
      </p>
    </section>
  );
}

