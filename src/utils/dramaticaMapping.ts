export class DramaticaMapper {
  private static readonly VALID_QUAD_TYPES = new Set([
    'Motivation',
    'Methodology',
    'Evaluation',
    'Purpose'
  ]);

  mapToQuads(storyElements: StoryElement[]): DramaticaQuad {
    this.validateElements(storyElements);
    
    const quad = this.constructQuad(storyElements);
    this.validateQuad(quad);
    
    return quad;
  }

  private validateElements(elements: StoryElement[]): void {
    if (!elements?.length) {
      throw new ValidationError('Story elements array cannot be empty');
    }

    elements.forEach(element => {
      if (!element.type || !element.value) {
        throw new ValidationError(`Invalid story element: ${JSON.stringify(element)}`);
      }
    });
  }

  private validateQuad(quad: DramaticaQuad): void {
    if (!DramaticaMapper.VALID_QUAD_TYPES.has(quad.type)) {
      throw new ValidationError(`Invalid quad type: ${quad.type}`);
    }
  }
} 