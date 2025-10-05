import { z } from 'zod';

export const jwtPayloadSchema = z.object({
  sub: z.uuid(),
  email: z.email(),
  jti: z.uuid(),
});

export type JwtPayload = z.infer<typeof jwtPayloadSchema>;
