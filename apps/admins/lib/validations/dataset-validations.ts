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

export type DatasetMetadataInput = TopicNamesInput;
