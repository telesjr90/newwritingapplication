import {
  NovoCard,
  NovoIcon,
  NovoList,
  NovoListItem,
  NovoText,
} from 'novo-elements';
import React from 'react';
import styles from 'HarryPotterAnalysis.module.scss';

interface Theme {
  name: string;
  description: string;
  examples: string[];
}

interface Character {
  name: string;
  role: string;
  traits: string[];
  analysis: string;
}

export const HarryPotterAnalysis: React.FC = () => {
  const themes: Theme[] = [
    {
      name: 'Family Dynamics',
      description:
        "The contrast between Harry's biological family and his chosen family",
      examples: [
        "Mrs. Weasley's maternal care vs Aunt Petunia's hostility",
        "The Dursleys' fear and rejection vs the Weasleys' acceptance",
      ],
    },
    {
      name: 'Power and Control',
      description:
        'The shifting power dynamics between magical and non-magical characters',
      examples: [
        "Harry's newfound confidence with magic knowledge",
        "The Dursleys' diminishing authority over Harry",
      ],
    },
  ];

  const characters: Character[] = [
    {
      name: 'Harry Potter',
      role: 'Protagonist',
      traits: ['Confident', 'Mischievous', 'Resilient'],
      analysis:
        'Shows significant character growth, now using his magical knowledge as a source of confidence against the Dursleys',
    },
    {
      name: 'Uncle Vernon',
      role: 'Antagonist',
      traits: ['Hostile', 'Fearful', 'Controlling'],
      analysis: "Represents the mundane world's rejection and fear of magic",
    },
    {
      name: 'Mrs. Weasley',
      role: 'Supporting',
      traits: ['Kind', 'Nurturing', 'Accepting'],
      analysis:
        'Provides the maternal care and acceptance Harry lacks from his biological family',
    },
  ];

  return (
    <div className={styles.container}>
      <NovoCard>
        <NovoText heading size="lg" className={styles.title}>
          Literary Analysis
        </NovoText>

        <div className={styles.section}>
          <NovoText heading size="md">
            Thematic Analysis
          </NovoText>
          <NovoList>
            {themes.map((theme, index) => (
              <NovoListItem key={index} className={styles.themeItem}>
                <div>
                  <NovoText bold>{theme.name}</NovoText>
                  <NovoText>{theme.description}</NovoText>
                  <ul className={styles.exampleList}>
                    {theme.examples.map((example, i) => (
                      <li key={i}>{example}</li>
                    ))}
                  </ul>
                </div>
              </NovoListItem>
            ))}
          </NovoList>
        </div>

        <div className={styles.section}>
          <NovoText heading size="md">
            Character Analysis
          </NovoText>
          <NovoList>
            {characters.map((character, index) => (
              <NovoListItem key={index} className={styles.characterItem}>
                <div>
                  <div className={styles.characterHeader}>
                    <NovoText bold>{character.name}</NovoText>
                    <NovoText color="subtle">({character.role})</NovoText>
                  </div>
                  <div className={styles.traits}>
                    {character.traits.map((trait, i) => (
                      <span key={i} className={styles.trait}>
                        <NovoIcon name="check" size="sm" />
                        {trait}
                      </span>
                    ))}
                  </div>
                  <NovoText>{character.analysis}</NovoText>
                </div>
              </NovoListItem>
            ))}
          </NovoList>
        </div>

        <div className={styles.section}>
          <NovoText heading size="md">
            Narrative Significance
          </NovoText>
          <NovoText>
            This scene marks a crucial turning point in Harry's character
            development. His playful threat to use magic, while knowing he
            actually cannot, demonstrates both his growing confidence and his
            ability to use his reputation as a wizard to stand up to his
            previously domineering family. The contrast between Mrs. Weasley's
            warmth and the Dursleys' coldness further emphasizes the two worlds
            Harry now inhabits.
          </NovoText>
        </div>
      </NovoCard>
    </div>
  );
};
