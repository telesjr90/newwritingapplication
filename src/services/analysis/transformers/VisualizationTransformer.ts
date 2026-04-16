import { z } from 'zod';
import { ValidationError, type ValidationResult } from '@/services/analysis/transformers/validators/DataValidator';

// Base transformer interface
export interface DataTransformer<TInput, TOutput> {
  transform(input: TInput): Promise<TOutput>;
  validateInput(input: unknown): Promise<ValidationResult<TInput>>;
  validateOutput(output: unknown): Promise<ValidationResult<TOutput>>;
}

// Visualization data schemas
export const visualizationInputSchema = z.object({
  data: z.unknown(),
  type: z.enum(['bar', 'line', 'scatter', 'pie']),
  options: z.record(z.unknown()).optional(),
});

export const visualizationOutputSchema = z.object({
  processedData: z.unknown(),
  layout: z.record(z.unknown()),
  config: z.record(z.unknown()).optional(),
});

export type VisualizationInput = z.infer<typeof visualizationInputSchema>;
export type VisualizationOutput = z.infer<typeof visualizationOutputSchema>;

// Visualization transformer class
export class VisualizationTransformer implements DataTransformer<VisualizationInput, VisualizationOutput> {
  private static instance: VisualizationTransformer;
  private transformCache: Map<string, VisualizationOutput>;

  private constructor() {
    this.transformCache = new Map();
  }

  static getInstance(): VisualizationTransformer {
    if (!VisualizationTransformer.instance) {
      VisualizationTransformer.instance = new VisualizationTransformer();
    }
    return VisualizationTransformer.instance;
  }

  async validateInput(input: unknown): Promise<ValidationResult<VisualizationInput>> {
    try {
      const validatedData = await visualizationInputSchema.parseAsync(input);
      return {
        isValid: true,
        data: validatedData,
      };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return {
          isValid: false,
          errors: error.errors.map(
            (err) => new ValidationError(err.message, 'INPUT_VALIDATION_ERROR', err)
          ),
        };
      }
      throw error;
    }
  }

  async validateOutput(output: unknown): Promise<ValidationResult<VisualizationOutput>> {
    try {
      const validatedData = await visualizationOutputSchema.parseAsync(output);
      return {
        isValid: true,
        data: validatedData,
      };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return {
          isValid: false,
          errors: error.errors.map(
            (err) => new ValidationError(err.message, 'OUTPUT_VALIDATION_ERROR', err)
          ),
        };
      }
      throw error;
    }
  }

  private getCacheKey(input: VisualizationInput): string {
    return JSON.stringify({
      data: input.data,
      type: input.type,
      options: input.options,
    });
  }

  async transform(input: VisualizationInput): Promise<VisualizationOutput> {
    const cacheKey = this.getCacheKey(input);

    if (this.transformCache.has(cacheKey)) {
      return this.transformCache.get(cacheKey)!;
    }

    const inputValidation = await this.validateInput(input);
    if (!inputValidation.isValid) {
      throw new ValidationError(
        'Invalid visualization input',
        'TRANSFORM_ERROR',
        inputValidation.errors
      );
    }

    // Transform the data based on visualization type
    const transformedData = await this.transformByType(input);

    const outputValidation = await this.validateOutput(transformedData);
    if (!outputValidation.isValid) {
      throw new ValidationError(
        'Invalid visualization output',
        'TRANSFORM_ERROR',
        outputValidation.errors
      );
    }

    this.transformCache.set(cacheKey, transformedData);
    return transformedData;
  }

  private async transformByType(input: VisualizationInput): Promise<VisualizationOutput> {
    const { data, type, options } = input;

    // Default layout configuration
    const baseLayout = {
      showlegend: true,
      margin: { t: 50, r: 50, b: 50, l: 50 },
      ...options?.layout,
    };

    switch (type) {
      case 'bar':
        return this.transformBarChart(data, baseLayout);
      case 'line':
        return this.transformLineChart(data, baseLayout);
      case 'scatter':
        return this.transformScatterPlot(data, baseLayout);
      case 'pie':
        return this.transformPieChart(data, baseLayout);
      default:
        throw new ValidationError(
          `Unsupported visualization type: ${type}`,
          'TRANSFORM_ERROR'
        );
    }
  }

  private async transformBarChart(
    data: unknown,
    baseLayout: Record<string, unknown>
  ): Promise<VisualizationOutput> {
    return {
      processedData: data,
      layout: {
        ...baseLayout,
        barmode: 'group',
      },
      config: {
        responsive: true,
      },
    };
  }

  private async transformLineChart(
    data: unknown,
    baseLayout: Record<string, unknown>
  ): Promise<VisualizationOutput> {
    return {
      processedData: data,
      layout: {
        ...baseLayout,
        hovermode: 'closest',
      },
      config: {
        responsive: true,
      },
    };
  }

  private async transformScatterPlot(
    data: unknown,
    baseLayout: Record<string, unknown>
  ): Promise<VisualizationOutput> {
    return {
      processedData: data,
      layout: {
        ...baseLayout,
        hovermode: 'closest',
      },
      config: {
        responsive: true,
      },
    };
  }

  private async transformPieChart(
    data: unknown,
    baseLayout: Record<string, unknown>
  ): Promise<VisualizationOutput> {
    return {
      processedData: data,
      layout: {
        ...baseLayout,
      },
      config: {
        responsive: true,
      },
    };
  }

  clearCache(): void {
    this.transformCache.clear();
  }
}
