import 'server-only';
import { getCurrentUser } from '@/lib/auth';
import { type Db, dbDemo, dbReal } from '.';

// The single seam: authenticated visitors read/write the real DB, guests the demo DB.
// Resolves access from the session cookie server-side; callers (incl. client-invoked
// server actions) never pass a handle, so it can't be spoofed.
//
// Revalidation policy (why mutations mostly don't call revalidatePath):
// Reading the session cookie here opts EVERY data route into dynamic rendering. With
// Next's default `staleTimes.dynamic = 0`, dynamic routes are never reused from the
// client Router Cache, so any client-side navigation refetches the destination's RSC
// from the server and reflects the latest DB state. Therefore cross-route freshness is
// automatic and `revalidatePath` is unnecessary for it. We only revalidate (or
// router.refresh) for IN-PLACE updates: mutating while staying on the same screen,
// where no navigation occurs (see deleteExecution -> revalidatePath('/stats'), and the
// add form's conditional router.refresh()). Caveat: this correctness depends on these
// routes staying dynamic; if one were ever made static/ISR, re-add revalidatePath.
export const getRequestContext = async (): Promise<{ db: Db; user: Awaited<ReturnType<typeof getCurrentUser>> }> => {
  const user = await getCurrentUser();
  return { db: user ? dbReal : dbDemo, user };
};

export const getRequestDb = async (): Promise<Db> => (await getRequestContext()).db;
