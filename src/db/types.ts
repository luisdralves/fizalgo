import type { division, execution, person, session, task, user } from './schema';

export type Person = typeof person.$inferSelect;
export type Division = typeof division.$inferSelect;
export type Task = typeof task.$inferSelect;
export type Execution = typeof execution.$inferSelect;
export type User = typeof user.$inferSelect;
export type Session = typeof session.$inferSelect;
