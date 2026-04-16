export interface AnalysisParams {
    documentId: string
    content: string
    segmentationStrategy?: 'paragraph' | 'chapter'
    language?: 'en' | 'es' | 'fr'
}
