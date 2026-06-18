import { SentimentLabel } from '../../domain/enums/sentiment-label.enum';

export interface SentimentResponseDto {
  label: SentimentLabel;
  score: number;
}
