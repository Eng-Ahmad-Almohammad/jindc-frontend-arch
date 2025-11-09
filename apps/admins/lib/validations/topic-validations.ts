import { z } from 'zod';

type TranslationFunction = (
  key: string,
  options?: Record<string, unknown>
) => string;

/**
 * Reusable validation schema factory for topic names
 * Max 255 characters, required, non-empty string
 * @param t - Translation function
 */
export const createTopicNameSchema = (t: TranslationFunction) =>
  z
    .string({
      message: t('validation.required', {
        defaultValue: 'This field is required.',
      }),
    })
    .min(1, {
      message: t('validation.cannotBeEmpty', {
        defaultValue: 'This field cannot be empty.',
      }),
    })
    .max(255, {
      message: t('validation.maxLength', {
        max: 255,
        defaultValue: 'This field cannot exceed {{max}} characters.',
      }),
    })
    .trim();

/**
 * Validation schema factory for creating a new topic
 * @param t - Translation function
 */
export const createTopicSchema = (t: TranslationFunction) => {
  const topicNameSchema = createTopicNameSchema(t);
  return z.object({
    name_en: topicNameSchema,
    name_ar: topicNameSchema,
    description_en: z.string().optional().nullable(),
    description_ar: z.string().optional().nullable(),
  });
};

/**
 * Type inferred from the create topic schema (using default schema for type inference)
 */
const _defaultCreateTopicSchema = createTopicSchema(
  (key: string, options?: Record<string, unknown>) =>
    (options?.defaultValue as string) || key
);
export type CreateTopicInput = z.infer<typeof _defaultCreateTopicSchema>;

/**
 * Validation schema factory for topic names (used in forms)
 * @param t - Translation function
 */
export const createTopicNamesSchema = (t: TranslationFunction) => {
  const topicNameSchema = createTopicNameSchema(t);
  return z.object({
    arabicName: topicNameSchema,
    englishName: topicNameSchema,
  });
};

/**
 * Type for topic names form input (using default schema for type inference)
 */
const _defaultTopicNamesSchema = createTopicNamesSchema(
  (key: string, options?: Record<string, unknown>) =>
    (options?.defaultValue as string) || key
);
export type TopicNamesInput = z.infer<typeof _defaultTopicNamesSchema>;
