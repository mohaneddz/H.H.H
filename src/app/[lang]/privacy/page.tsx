import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { Card } from '@/components/ui/card';
import { CrisisResourceList } from '@/components/common/crisisResourceList';
import { Tx } from '@/i18n/translated';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMetadata((await params).lang, { path: routes.privacy, title: 'Privacy & safety' });
}

export default function PrivacyPage() {
  return (
    <AppShell className='space-y-5'>
      <h1 className='font-heading text-5xl'><Tx>Privacy & Safety</Tx></h1>
      <div className='grid gap-4 md:grid-cols-2'>
        <Card>
          <h2 className='font-semibold'><Tx>Where your data lives</Tx></h2>
          <p className='mt-2 text-sm text-[var(--color-muted)]'>
            <Tx>{"In your browser's local storage on this device — your profile, test answers, results, check-ins, and saved notes. There is no account, no sign-in, and no server holding a copy."}</Tx>
          </p>
        </Card>
        <Card>
          <h2 className='font-semibold'><Tx>What that means</Tx></h2>
          <p className='mt-2 text-sm text-[var(--color-muted)]'>
            <Tx>Your data does not follow you to another browser or device, and clearing your browser data erases it. Anyone with access to this device and browser profile can see it.</Tx>
          </p>
        </Card>
        <Card>
          <h2 className='font-semibold'><Tx>AI usage</Tx></h2>
          <p className='mt-2 text-sm text-[var(--color-muted)]'>
            <Tx>AI interpretation is the one feature that leaves your device: the result you choose to interpret is sent to the Groq API to generate a response. Opening the AI interpreter starts a gentle explanation automatically, using your latest result unless you opened a specific result.</Tx>
          </p>
        </Card>
        <Card>
          <h2 className='font-semibold'><Tx>Export or delete</Tx></h2>
          <p className='mt-2 text-sm text-[var(--color-muted)]'>
            <Tx>Your profile page can export everything as a JSON file, or erase all of it from this device in one step. No request or approval needed — it is your browser.</Tx>
          </p>
        </Card>
      </div>
      <Card>
        <h2 className='font-semibold'><Tx>Important</Tx></h2>
        <p className='mt-2 text-sm text-[var(--color-muted)]'><Tx>This is not therapy or diagnosis. A few tests here are real clinical screeners (e.g. depression, anxiety, PTSD, suicide-risk screening) offered for informational reflection only, not assessment by a qualified professional.</Tx></p>
        <CrisisResourceList className='mt-3' />
      </Card>
    </AppShell>
  );
}

