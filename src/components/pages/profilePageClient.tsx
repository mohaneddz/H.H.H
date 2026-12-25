'use client';

import { useRef, useState } from 'react';
import { Check, Download, FileUp, Trash2, Upload } from 'lucide-react';
import { AppShell } from '@/components/common/appShell';
import { Avatar } from '@/components/common/avatar';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useProfile } from '@/hooks/useProfile';
import { usePersonalData } from '@/hooks/usePersonalData';
import { accentOptions, avatarEmojiOptions, clearProfile, fileToAvatarDataUrl } from '@/utils/storage/profile';
import { clearPersonalData } from '@/utils/storage/personalData';
import { clearSafetyPlan, mergeSafetyPlans, parseSafetyPlan, readSafetyPlan, writeSafetyPlan } from '@/utils/storage/safetyPlan';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/formatting';
import { useLocale } from '@/i18n/useLocale';
import { Tx } from '@/i18n/translated';

export function ProfilePageClient() {
  const { tx } = useLocale();
  const { profile, updateProfile, hasProfile } = useProfile();
  const { checkIns, results, savedThoughts, drafts, importSnapshot } = usePersonalData();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [savedNote, setSavedNote] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState('');
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null);

  const nameValue = nameDraft ?? profile.displayName;

  const stats = [
    { label: 'Test results', value: results.length },
    { label: 'Check-ins', value: checkIns.length },
    { label: 'Saved thoughts', value: savedThoughts.length },
    { label: 'Tests in progress', value: drafts.length },
  ];

  const saveName = () => {
    updateProfile({ displayName: nameValue.trim() });
    setNameDraft(null);
    setSavedNote(true);
    window.setTimeout(() => setSavedNote(false), 2000);
  };

  const onPickImage = async (file: File | undefined) => {
    if (!file) return;
    setAvatarError(null);

    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      updateProfile({ avatarKind: 'image', avatarImage: dataUrl });
    } catch (error) {
      setAvatarError(error instanceof Error ? error.message : 'Could not use that image.');
    }
  };

  const importData = async (file: File | undefined) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Record<string, unknown>;
      if (!Array.isArray(parsed.results) && !Array.isArray(parsed.checkIns) && !Array.isArray(parsed.savedThoughts)) {
        setImportMessage('That file does not look like a Happy Healthy Human export.');
        return;
      }
      const added = importSnapshot(parsed);
      writeSafetyPlan(mergeSafetyPlans(readSafetyPlan(), parseSafetyPlan(parsed.safetyPlan)));
      setImportMessage(added ? tx('New entries imported: {count}. Anything already here was left as it was.', { count: added }) : 'Everything in that file is already on this device.');
    } catch {
      setImportMessage('Could not read that file. Pick a .json export from this app.');
    }
  };

  const exportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      results,
      checkIns,
      savedThoughts,
      drafts,
      safetyPlan: readSafetyPlan(),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `happy-healthy-human-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const wipeEverything = () => {
    if (deletePhrase !== 'DELETE') {
      setDeleteMessage('Type DELETE to confirm.');
      return;
    }

    clearPersonalData();
    clearProfile();
    clearSafetyPlan();
    setDeletePhrase('');
    setDeleteMessage('All local data erased from this device.');
  };

  return (
    <AppShell className='space-y-5'>
      <section className='space-y-2'>
        <h1 className='font-heading text-5xl text-[var(--color-text-strong)]'><Tx>Your profile</Tx></h1>
        <p className='max-w-2xl text-[var(--color-muted)]'>
          <Tx>There is no account and no sign-in. Everything below is stored only in this browser, on this device.</Tx>
        </p>
      </section>

      {!hasProfile ? (
        <Card className='border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] text-[var(--color-warning-text)]'>
          <p className='text-sm'><Tx>Pick a name and an avatar so results and check-ins feel like yours. You can change both any time.</Tx></p>
        </Card>
      ) : null}

      <Card className='space-y-5'>
        <div className='flex items-center gap-4'>
          <Avatar profile={profile} size={64} />
          <div className='min-w-0'>
            <p className='font-heading text-2xl text-[var(--color-text-strong)]'>{profile.displayName.trim() || tx('Unnamed')}</p>
            <p className='text-sm text-[var(--color-muted)]'>
              {profile.createdAt ? tx('On this device since {date}', { date: formatDate(profile.createdAt) }) : tx('Not saved yet')}
            </p>
          </div>
        </div>

        <div className='space-y-2'>
          <label htmlFor='display-name' className='text-sm font-semibold text-[var(--color-text)]'>
            <Tx>What should we call you?</Tx>
          </label>
          <div className='flex flex-wrap gap-2'>
            <Input
              id='display-name'
              className='max-w-xs'
              value={nameValue}
              maxLength={48}
              placeholder={tx('Your name or a nickname')}
              onChange={(event) => setNameDraft(event.target.value)}
            />
            <Button onClick={saveName}>{savedNote ? tx('Saved') : tx('Save')}</Button>
          </div>
        </div>

        <div className='space-y-2'>
          <p className='text-sm font-semibold text-[var(--color-text)]'><Tx>Avatar</Tx></p>
          <div className='flex flex-wrap gap-2'>
            {avatarEmojiOptions.map((emoji) => {
              const active = profile.avatarKind === 'emoji' && profile.avatarEmoji === emoji;
              return (
                <button
                  key={emoji}
                  type='button'
                  aria-label={tx('Use {emoji} as avatar', { emoji })}
                  aria-pressed={active}
                  onClick={() => updateProfile({ avatarKind: 'emoji', avatarEmoji: emoji })}
                  className={cn(
                    'grid h-11 w-11 place-items-center rounded-full border text-xl transition',
                    active
                      ? 'border-[var(--color-primary)] bg-[var(--color-surface-soft)]'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-soft)]',
                  )}
                >
                  {emoji}
                </button>
              );
            })}
          </div>

          <div className='flex flex-wrap items-center gap-2 pt-1'>
            <input
              ref={fileInputRef}
              type='file'
              accept='image/*'
              className='hidden'
              onChange={(event) => {
                void onPickImage(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
            <Button variant='secondary' onClick={() => fileInputRef.current?.click()}>
              <Upload size={14} />
              <Tx>Upload a picture</Tx>
            </Button>
            {profile.avatarImage ? (
              <Button variant='ghost' onClick={() => updateProfile({ avatarKind: 'emoji', avatarImage: undefined })}>
                <Tx>Remove picture</Tx>
              </Button>
            ) : null}
          </div>
          <p className='text-xs text-[var(--color-muted)]'>
            <Tx>Pictures are cropped and shrunk in your browser before being saved locally. Nothing is uploaded anywhere.</Tx>
          </p>
          {avatarError ? <p className='text-sm text-[var(--color-danger-text)]'>{tx(avatarError)}</p> : null}
        </div>

        <div className='space-y-2'>
          <p className='text-sm font-semibold text-[var(--color-text)]'><Tx>Accent</Tx></p>
          <div className='flex flex-wrap gap-2'>
            {accentOptions.map((accent) => {
              const active = profile.accent === accent.value;
              return (
                <button
                  key={accent.value}
                  type='button'
                  aria-label={tx(accent.label)}
                  aria-pressed={active}
                  onClick={() => updateProfile({ accent: accent.value })}
                  className={cn(
                    'grid h-9 w-9 place-items-center rounded-full border-2 transition',
                    active ? 'border-[var(--color-text-strong)]' : 'border-transparent',
                  )}
                  style={{ backgroundColor: accent.value }}
                >
                  {active ? <Check size={14} className='text-white' /> : null}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      <Card className='space-y-4'>
        <h2 className='font-heading text-3xl'><Tx>What is stored on this device</Tx></h2>
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
          {stats.map((stat) => (
            <div key={stat.label} className='rounded-[1.2rem] border border-[var(--color-border)] p-3'>
              <p className='font-heading text-3xl text-[var(--color-text-strong)]'>{stat.value}</p>
              <p className='text-sm text-[var(--color-muted)]'>{tx(stat.label)}</p>
            </div>
          ))}
        </div>
        <div className='flex flex-wrap gap-2'>
          <Button variant='secondary' onClick={exportData}>
            <Download size={14} />
            <Tx>Export everything as JSON</Tx>
          </Button>
          <input
            ref={importInputRef}
            type='file'
            accept='application/json,.json'
            className='hidden'
            onChange={(event) => {
              void importData(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
          <Button variant='secondary' onClick={() => importInputRef.current?.click()}>
            <FileUp size={14} />
            <Tx>Import an export</Tx>
          </Button>
        </div>
        {importMessage ? <p className='text-sm text-[var(--color-muted)]' aria-live='polite'>{tx(importMessage)}</p> : null}
      </Card>

      <Card className='space-y-3 border-[var(--color-danger-border)] bg-[var(--color-danger-bg)]'>
        <h2 className='font-heading text-3xl text-[var(--color-danger-text)]'><Tx>Erase local data</Tx></h2>
        <p className='text-sm text-[var(--color-muted)]'>
          <Tx>Clearing your browser data does the same thing. This removes your profile, results, check-ins, saved thoughts, your safety plan and any test in progress. It cannot be undone, so export first if you want a copy.</Tx>
        </p>
        <Input
          className='max-w-xs'
          value={deletePhrase}
          onChange={(event) => setDeletePhrase(event.target.value)}
          placeholder={tx('Type DELETE to confirm')}
          aria-label={tx('Type DELETE to confirm erasing local data')}
        />
        {deleteMessage ? <p className='text-sm text-[var(--color-danger-text)]'>{tx(deleteMessage)}</p> : null}
        <Button variant='secondary' onClick={wipeEverything}>
          <Trash2 size={14} />
          <Tx>Erase everything</Tx>
        </Button>
      </Card>
    </AppShell>
  );
}
