import { Body, Controller, Post } from '@nestjs/common';
import { AnalyzeSentimentUseCase } from '../../application/use-cases/analyze-sentiment.usecase';
import { SentimentRequestDto } from '../../application/dtos/sentiment-request.dto';
import { SentimentResponseDto } from '../../application/dtos/sentiment-response.dto';

@Controller('sentiment')
export class SentimentController {
  constructor(
    private readonly analyzeSentimentUseCase: AnalyzeSentimentUseCase,
  ) {}

  @Post()
  analyze(@Body() request: SentimentRequestDto): SentimentResponseDto {
    const result = this.analyzeSentimentUseCase.execute(request.text);
    return { label: result.label, score: result.score };
  }
}
