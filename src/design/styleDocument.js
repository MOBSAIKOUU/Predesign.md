/** Validates current designs and migrates the visual settings from saved page designs. */
import { z } from 'zod';
import { designSchema, motionSchema, systemStylesSchema } from './designSchema';
import { getStyleDefaults, styleIds } from './styleDirections';
import legacyCatalog from './legacyCatalog.json';
import { defaultMotion } from '../motion/motionProfiles';
import { previewLayouts } from '../preview/previewLayouts';

export const defaultPreviewTitle = 'Project overview';
export const previewTitleLimit = 500;

const currentDocument = z
  .object({
    schemaVersion: z.literal(2),
    styleId: z.enum(styleIds),
    systemStyles: systemStylesSchema,
    motion: motionSchema,
    preview: z
      .object({
        layoutId: z.enum(Object.keys(previewLayouts)),
        title: z.string().max(previewTitleLimit),
      })
      .strict(),
  })
  .strict();

const legacyDirections = {
  flat: 'minimalism',
  glass: 'bento',
  neumorphism: 'bento',
  rounded: 'bento',
  studio: 'editorial',
  technical: 'utilitarian',
};

const legacyTitleIds = {
  dashboard: 'dashboard-title',
  platform: 'platform-header',
  mobile: 'mobile-header',
};

function migrateStyleDocument(value) {
  if (value?.schemaVersion === 2 && value.styleId === 'technical') {
    return { ...value, styleId: legacyDirections.technical };
  }
  if (value?.schemaVersion !== 1) return value;
  const result = designSchema.safeParse(value);
  if (!result.success) return value;
  const saved = result.data;
  const template = legacyCatalog.find((entry) => entry.id === saved.templateId);
  const oldStyle = template.presets[saved.presetId];
  const styleId = styleIds.includes(oldStyle)
    ? oldStyle
    : (legacyDirections[oldStyle] ?? 'minimalism');
  const titleId = legacyTitleIds[saved.templateId] ?? saved.templateId + '-heading';
  return {
    ...createStyleDocument(styleId, saved.templateId),
    systemStyles: saved.systemStyles,
    motion: saved.motion,
    preview: {
      layoutId: saved.templateId,
      title: saved.elementSettings[titleId]?.text?.heading ?? defaultPreviewTitle,
    },
  };
}

export const styleDocumentSchema = z.preprocess(migrateStyleDocument, currentDocument);

export function createStyleDocument(styleId = 'minimalism', layoutId = 'landing') {
  return {
    schemaVersion: 2,
    styleId,
    systemStyles: getStyleDefaults(styleId),
    motion: { ...defaultMotion },
    preview: { layoutId, title: defaultPreviewTitle },
  };
}
