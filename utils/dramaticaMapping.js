"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DramaticaMapper = void 0;
class DramaticaMapper {
    mapToQuads(storyElements) {
        this.validateElements(storyElements);
        const quad = this.constructQuad(storyElements);
        this.validateQuad(quad);
        return quad;
    }
    validateElements(elements) {
        if (!elements?.length) {
            throw new ValidationError('Story elements array cannot be empty');
        }
        elements.forEach(element => {
            if (!element.type || !element.value) {
                throw new ValidationError(`Invalid story element: ${JSON.stringify(element)}`);
            }
        });
    }
    validateQuad(quad) {
        if (!DramaticaMapper.VALID_QUAD_TYPES.has(quad.type)) {
            throw new ValidationError(`Invalid quad type: ${quad.type}`);
        }
    }
}
exports.DramaticaMapper = DramaticaMapper;
DramaticaMapper.VALID_QUAD_TYPES = new Set([
    'Motivation',
    'Methodology',
    'Evaluation',
    'Purpose'
]);
