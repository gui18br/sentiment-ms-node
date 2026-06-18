import { SentimentResult } from '../value-objects/sentiment-result';

export interface SentimentAnalyzer {
  analyze(text: string): SentimentResult;
}
