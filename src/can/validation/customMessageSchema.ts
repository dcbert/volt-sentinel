import { z } from 'zod';
import { CAN_MESSAGE_REGISTRY } from '../registry';
import type { CustomCANFile, CustomMessageDef } from '../types';

const hexIdRegex = /^0x[0-9A-Fa-f]+$/;

const valueTableSchema = z.record(
  z.string().regex(/^\d+$/, 'valueTable keys must be numeric'),
  z.string(),
);

const signalDefSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Signal name is required')
      .regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/, 'Invalid signal name'),
    startBit: z
      .number()
      .int()
      .min(0, 'startBit must be between 0 and 63')
      .max(63, 'startBit must be between 0 and 63'),
    bitLength: z
      .number()
      .int()
      .min(1, 'bitLength must be at least 1')
      .max(64, 'bitLength must be at most 64'),
    isSigned: z.boolean(),
    byteOrder: z.enum(['motorola', 'intel']).optional(),
    scale: z
      .number()
      .finite('Invalid scale value: must be finite number')
      .optional(),
    offset: z
      .number()
      .finite('Invalid offset value: must be finite number')
      .optional(),
    unit: z.string().optional(),
    min: z.number().finite().optional(),
    max: z.number().finite().optional(),
    precision: z.number().int().min(0).optional(),
    valueTable: valueTableSchema.optional(),
  })
  .passthrough()
  .superRefine((signal, ctx) => {
    if (signal.startBit + signal.bitLength > 64) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Signal '${signal.name}' startBit + bitLength exceeds DLC 8 (bit ${signal.startBit + signal.bitLength})`,
        path: ['startBit'],
      });
    }
  });

const messageDefSchema = z
  .object({
    id: z.union([
      z.number().int().nonnegative(),
      z.string().regex(hexIdRegex, 'ID must be a number or hex string like 0x257'),
    ]),
    name: z.string().min(1, 'Message name is required'),
    dlc: z.number().int().min(1).max(8).default(8),
    category: z.string().optional(),
    enabled: z.boolean().optional(),
    signals: z.array(signalDefSchema).min(1, 'Message must have at least one signal'),
  })
  .passthrough()
  .superRefine((message, ctx) => {
    const names = new Set<string>();
    for (const signal of message.signals) {
      if (names.has(signal.name)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate signal name '${signal.name}' in message '${message.name}'`,
          path: ['signals'],
        });
      }
      names.add(signal.name);
    }
  });

const customCANFileSchema = z
  .object({
    version: z.string().min(1),
    app: z.string().optional(),
    description: z.string().optional(),
    exportedAt: z.string().optional(),
    messages: z.array(messageDefSchema).min(1, 'File must contain at least one message'),
  })
  .passthrough();

export function normalizeId(id: number | string): number {
  if (typeof id === 'number') {
    return id;
  }
  return parseInt(id, 16);
}

export function getCoreMessageIds(): Set<number> {
  return new Set(CAN_MESSAGE_REGISTRY.map(message => message.id));
}

export function validateNoCoreCollision(
  messages: Array<{id: number | string; name: string; duplicated?: boolean}>,
): void {
  const coreIds = getCoreMessageIds();
  for (const message of messages) {
    const id = normalizeId(message.id);
    if (coreIds.has(id)) {
      message.duplicated = true;
      // throw new Error(
      //   `Duplicate message ID 0x${id.toString(16).toUpperCase()} already exists in core registry`,
      // );
    }
  }
}

export function parseCustomCANFile(json: unknown): CustomCANFile {
  const parsed = customCANFileSchema.safeParse(json);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map(issue => issue.message)
      .join('; ');
    throw new Error(`Invalid custom CAN file: ${issues}`);
  }

  validateNoCoreCollision(parsed.data.messages);

  return {
    version: parsed.data.version,
    app: parsed.data.app,
    description: parsed.data.description,
    exportedAt: parsed.data.exportedAt,
    messages: parsed.data.messages.filter(message => !message.duplicated).map(message => ({
      id: normalizeId(message.id),
      name: message.name,
      dlc: message.dlc,
      category: message.category,
      signals: message.signals.map(signal => ({
        ...signal,
        byteOrder: signal.byteOrder ?? 'motorola',
        scale: signal.scale ?? 1,
        offset: signal.offset ?? 0,
        valueTable: signal.valueTable
          ? Object.fromEntries(
              Object.entries(signal.valueTable).map(([key, value]) => [
                Number(key),
                value,
              ]),
            )
          : undefined,
      })),
    })),
  };
}

export function fileToCustomMessageDefs(
  file: CustomCANFile,
  importedAt = new Date().toISOString(),
): CustomMessageDef[] {
  return file.messages.map(message => ({
    id: typeof message.id === 'number' ? message.id : normalizeId(message.id),
    name: message.name,
    dlc: message.dlc,
    category: message.category,
    signals: message.signals,
    enabled: true,
    source: 'custom' as const,
    importedAt,
  }));
}

export function formatValidationError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'Unknown validation error';
}