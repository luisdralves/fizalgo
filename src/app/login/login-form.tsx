'use client';

import { Button, Input, Label, TextField } from '@heroui/react';
import { useActionState } from 'react';
import { type LoginState, login } from '@/app/actions';
import type { I18N } from '@/i18n';

type Props = { i18n: I18N['login'] };

export function LoginForm({ i18n }: Props) {
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={formAction} className='grid gap-4'>
      <TextField name='username' isRequired>
        <Label>{i18n.username}</Label>
        <Input autoComplete='username' />
      </TextField>

      <TextField name='password' type='password' isRequired>
        <Label>{i18n.password}</Label>
        <Input autoComplete='current-password' />
      </TextField>

      {state.error && (
        <p className='text-destructive text-sm'>
          {i18n.errors[state.error as keyof I18N['login']['errors']] ?? i18n.errors.invalid}
        </p>
      )}

      <Button type='submit' isDisabled={isPending}>
        {i18n.submit}
      </Button>
    </form>
  );
}
