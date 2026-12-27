/** Validates saved design values and checks that every element, text field, variant, and guidance pack belongs to the selected template. */
import { z } from 'zod';
import legacyCatalog from './legacyCatalog.json';
import { fontOptions } from './fontOptions';
import { designPrincipleIds } from './designPrinciples';

import { defaultMotion, motionProfiles, normalizeMotion } from '../motion/motionProfiles';

export const motionSchema = z
  .object({
    profileId: z.enum(Object.keys(motionProfiles)),
    intensity: z.enum(['off', 'subtle']),
    speed: z.literal('standard'),
  })
  .strict();

const color = z.string().regex(/^#[0-9a-f]{6}$/i, 'Use a six-digit hex color.');
const legacyPackIds = [
  'avoid-generic',
  'design-system',
  'typography',
  'accessibility',
  'responsive-layouts',
  'component-architecture',
  'ui-states',
  'dashboard-clarity',
  'motion',
];
export const systemStylesSchema = z
  .object({
    primaryColor: color,
    backgroundColor: color,
    surfaceColor: color,
    textColor: color,
    mutedColor: color,
    borderColor: color,
    fontFamily: z.enum(Object.keys(fontOptions)),
    baseFontSize: z.number().int().min(12).max(18),
    cornerRadius: z.number().int().min(0).max(24),
    density: z.enum(['comfortable', 'compact']),
    shadow: z.enum(['none', 'soft', 'elevated']),
    principles: z.array(z.enum(designPrincipleIds)).max(designPrincipleIds.length).default([]),
    includeTonticons: z.boolean().default(false),
  })
  .strict();
const elementSettingsSchema = z
  .object({
    text: z.record(z.string(), z.string().max(500)).optional(),
    variant: z.string().optional(),
    styles: z
      .object({
        backgroundColor: color.optional(),
        textColor: color.optional(),
        accentColor: color.optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

export const designSchema = z
  .object({
    schemaVersion: z.literal(1),
    templateId: z.string(),
    // Additive defaults preserve format-1 saves made before presets and motion existed.
    presetId: z.string().nullable().default(null),
    motion: z.preprocess(normalizeMotion, motionSchema).default(defaultMotion),
    systemStyles: systemStylesSchema,
    elementSettings: z.record(z.string(), elementSettingsSchema),
    selectedGuidancePackIds: z.array(z.enum(legacyPackIds)).max(legacyPackIds.length),
  })
  .strict()
  .superRefine((document, context) => {
    const template = legacyCatalog.find((entry) => entry.id === document.templateId);
    if (!template) {
      context.addIssue({ code: 'custom', message: 'Unknown template.', path: ['templateId'] });
      return;
    }

    if (document.presetId !== null) {
      if (!Object.hasOwn(template.presets, document.presetId)) {
        context.addIssue({
          code: 'custom',
          message: 'Choose a preset from the current layout family.',
          path: ['presetId'],
        });
      }
    }

    for (const [elementId, settings] of Object.entries(document.elementSettings)) {
      const element = template.elements.find((entry) => entry.id === elementId);
      if (!element) {
        context.addIssue({
          code: 'custom',
          message: 'Unknown editable element.',
          path: ['elementSettings', elementId],
        });
        continue;
      }
      if (settings.variant !== undefined && !element.supportedVariants.includes(settings.variant)) {
        context.addIssue({
          code: 'custom',
          message: 'Unsupported element variant.',
          path: ['elementSettings', elementId, 'variant'],
        });
      }
      for (const field of Object.keys(settings.text ?? {})) {
        if (!element.fields.includes(field)) {
          context.addIssue({
            code: 'custom',
            message: 'Unknown text field.',
            path: ['elementSettings', elementId, 'text', field],
          });
        }
      }
    }

    const uniqueIds = new Set(document.selectedGuidancePackIds);
    if (uniqueIds.size !== document.selectedGuidancePackIds.length) {
      context.addIssue({
        code: 'custom',
        message: 'Guidance packs must be unique.',
        path: ['selectedGuidancePackIds'],
      });
    }
    if (uniqueIds.has('dashboard-clarity') && !['dashboard', 'platform'].includes(template.id)) {
      context.addIssue({
        code: 'custom',
        message: 'Guidance does not apply to this template.',
        path: ['selectedGuidancePackIds'],
      });
    }
  });
