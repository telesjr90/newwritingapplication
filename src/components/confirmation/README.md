# AnalysisConfirmation

## Overview
Component description

## Props
| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| detectedEntities | {
        characters: DetectedCharacter[];
        traits: Map<string, CharacterTrait[]>;
        relationships: Map<string, Relationship[]>;
    } | true | - |  |
| onConfirm | (confirmed: {
        characters: DetectedCharacter[];
        traits: Map<string, CharacterTrait[]>;
        relationships: Map<string, Relationship[]>;
    }) => void | true | - |  |
| onCancel | () => void | true | - |  |
| character | DetectedCharacter | true | - |  |
| traits | CharacterTrait[] | true | - |  |
| relationships | Relationship[] | true | - |  |
| isConfirmed | boolean | false | - |  |
| onConfirm | (confirmed: boolean) => void | true | - |  |
| onEdit | () => void | true | - |  |

## Usage Examples


## Best Practices
- Add best practices here

## Accessibility
- Add accessibility guidelines here

## Related Components
- Add related components here
