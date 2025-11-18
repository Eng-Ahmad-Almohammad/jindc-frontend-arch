import {
  createTopicNamesSchema,
  type TopicNamesInput,
} from './topic-validations';

type TranslationFunction = (
  key: string,
  options?: Record<string, unknown>
) => string;

export const createDatasetMetadataSchema = (t: TranslationFunction) =>
  createTopicNamesSchema(t);

const _defaultDatasetMetadataSchema = createDatasetMetadataSchema(
  (key: string, options?: Record<string, unknown>) =>
    (options?.defaultValue as string) || key
);

export type DatasetMetadataInput = TopicNamesInput;
