from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional
import spacy
from transformers import pipeline
from worker_handler import start_worker
import asyncio
import sys

app = FastAPI()

# Load NLP models
nlp = spacy.load("en_core_web_lg")
sentiment_analyzer = pipeline("sentiment-analysis")
zero_shot_classifier = pipeline("zero-shot-classification")

class CharacterAnalysisRequest(BaseModel):
    name: str
    context: str
    existingCharacters: List[Dict[str, Any]]

class RelationshipAnalysisRequest(BaseModel):
    characterId: str
    context: str
    existingCharacters: List[Dict[str, Any]]

class ThroughlineAnalysisRequest(BaseModel):
    context: str

@app.post("/api/nlp/analyze-character")
async def analyze_character(request: CharacterAnalysisRequest):
    try:
        # Process the context with spaCy
        doc = nlp(request.context)

        # Extract character mentions and context
        character_mentions = []
        for sent in doc.sents:
            if request.name.lower() in sent.text.lower():
                character_mentions.append(sent.text)

        # Analyze traits using zero-shot classification
        trait_labels = [
            "brave", "intelligent", "kind", "ambitious", "loyal",
            "deceitful", "aggressive", "cautious", "creative", "determined"
        ]

        traits = []
        if character_mentions:
            trait_results = zero_shot_classifier(
                " ".join(character_mentions),
                trait_labels,
                multi_label=True
            )
            traits = [
                label for label, score in zip(trait_results["labels"], trait_results["scores"])
                if score > 0.5
            ]

        # Analyze relationships
        relationships = []
        for char in request.existingCharacters:
            if char.name.lower() in request.context.lower():
                # Analyze sentiment between characters
                relationship_context = []
                for sent in doc.sents:
                    if request.name.lower() in sent.text.lower() and char.name.lower() in sent.text.lower():
                        relationship_context.append(sent.text)

                if relationship_context:
                    sentiment = sentiment_analyzer(" ".join(relationship_context))
                    relationship_type = "ally" if sentiment[0]["label"] == "POSITIVE" else "enemy"
                    strength = abs(sentiment[0]["score"])

                    relationships.append(RelationshipAnalysis(
                        targetCharacterId=char.id,
                        type=relationship_type,
                        strength=strength,
                        dynamics=[]
                    ))

        return {
            "suggestedTraits": traits,
            "suggestedRelationships": relationships
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/nlp/analyze-relationships")
async def analyze_relationships(request: RelationshipsAnalysisRequest):
    try:
        doc = nlp(request.context)
        relationships = []

        for char1 in request.characters:
            for char2 in request.characters:
                if char1.id != char2.id:
                    relationship_context = []
                    for sent in doc.sents:
                        if char1.name.lower() in sent.text.lower() and char2.name.lower() in sent.text.lower():
                            relationship_context.append(sent.text)

                    if relationship_context:
                        sentiment = sentiment_analyzer(" ".join(relationship_context))
                        relationship_type = "ally" if sentiment[0]["label"] == "POSITIVE" else "enemy"
                        strength = abs(sentiment[0]["score"])

                        relationships.append(RelationshipAnalysis(
                            targetCharacterId=char2.id,
                            type=relationship_type,
                            strength=strength,
                            dynamics=[]
                        ))

        return relationships

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/nlp/analyze-throughlines")
async def analyze_throughlines(request: ThroughlineAnalysisRequest):
    try:
        doc = nlp(request.context)

        # Extract potential story beats
        story_beats = []
        for sent in doc.sents:
            # Look for sentences that might indicate plot points
            if any(token.dep_ in ['ROOT', 'nsubj'] for token in sent):
                story_beats.append(sent.text)

        # Identify potential throughlines using zero-shot classification
        throughline_types = [
            "overall story",
            "main plot",
            "character impact",
            "relationships",
            "internal conflict"
        ]

        throughlines = []
        if story_beats:
            results = zero_shot_classifier(
                story_beats,
                throughline_types,
                multi_label=True
            )

            # Group story beats by throughline type
            for beat_idx, beat in enumerate(story_beats):
                best_type = max(
                    zip(results['labels'], results['scores'][beat_idx]),
                    key=lambda x: x[1]
                )[0]

                throughline_type = {
                    "overall story": "overall",
                    "main plot": "main",
                    "character impact": "impact",
                    "relationships": "relationship",
                    "internal conflict": "internal"
                }[best_type]

                throughlines.append({
                    "id": f"t{len(throughlines)}",
                    "type": throughline_type,
                    "title": beat[:50] + "...",
                    "description": beat,
                    "points": [],
                    "characters": []
                })

        return {
            "throughlines": throughlines,
            "connections": []
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--worker":
        asyncio.run(start_worker())
    else:
        import uvicorn
        uvicorn.run(app, host="127.0.0.1", port=8000)
