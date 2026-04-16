import React, { useState } from 'react';

export interface FormattingRule {
  id: string;
  name: string;
  pattern: string;
  replacement: string;
  isRegex: boolean;
  isActive: boolean;
}

interface CustomFormattingProps {
  onApplyFormatting: (text: string) => void;
  content: string;
}

export const CustomFormatting: React.FC<CustomFormattingProps> = ({
  onApplyFormatting,
  content
}) => {
  const [rules, setRules] = useState<FormattingRule[]>([
    {
      id: 'smart-quotes',
      name: 'Smart Quotes',
      pattern: '"([^"]*)"',
      replacement: '"$1"',
      isRegex: true,
      isActive: true
    },
    {
      id: 'em-dash',
      name: 'Em Dash',
      pattern: ' -- ',
      replacement: ' — ',
      isRegex: false,
      isActive: true
    },
    {
      id: 'ellipsis',
      name: 'Ellipsis',
      pattern: '\\.{3}',
      replacement: '…',
      isRegex: true,
      isActive: true
    }
  ]);

  const [newRule, setNewRule] = useState<Omit<FormattingRule, 'id'>>({
    name: '',
    pattern: '',
    replacement: '',
    isRegex: false,
    isActive: true
  });

  const handleAddRule = () => {
    if (!newRule.name || !newRule.pattern || !newRule.replacement) {
      return;
    }

    const rule: FormattingRule = {
      ...newRule,
      id: Math.random().toString(36).substr(2, 9)
    };

    setRules([...rules, rule]);
    setNewRule({
      name: '',
      pattern: '',
      replacement: '',
      isRegex: false,
      isActive: true
    });
  };

  const handleToggleRule = (id: string) => {
    setRules(rules.map(rule =>
      rule.id === id ? { ...rule, isActive: !rule.isActive } : rule
    ));
  };

  const handleDeleteRule = (id: string) => {
    setRules(rules.filter(rule => rule.id !== id));
  };

  const applyFormatting = () => {
    let formattedText = content;

    rules.forEach(rule => {
      if (!rule.isActive) {return;}

      if (rule.isRegex) {
        try {
          const regex = new RegExp(rule.pattern, 'g');
          formattedText = formattedText.replace(regex, rule.replacement);
        } catch (error) {
          console.error(`Invalid regex pattern in rule: ${rule.name}`, error);
        }
      } else {
        formattedText = formattedText.split(rule.pattern).join(rule.replacement);
      }
    });

    onApplyFormatting(formattedText);
  };

  return (
    <div className="custom-formatting">
      <div className="formatting-header">
        <h3>Custom Formatting</h3>
        <button
          className="primary-button"
          onClick={applyFormatting}
        >
          Apply Formatting
        </button>
      </div>

      <div className="rules-list">
        {rules.map(rule => (
          <div key={rule.id} className="rule-item">
            <div className="rule-header">
              <label className="rule-toggle">
                <input
                  type="checkbox"
                  checked={rule.isActive}
                  onChange={() => handleToggleRule(rule.id)}
                />
                <span className="rule-name">{rule.name}</span>
              </label>
              <button
                className="icon-button danger"
                onClick={() => handleDeleteRule(rule.id)}
                title="Delete Rule"
              >
                ×
              </button>
            </div>
            <div className="rule-details">
              <div className="rule-pattern">
                Pattern: <code>{rule.pattern}</code>
              </div>
              <div className="rule-replacement">
                Replacement: <code>{rule.replacement}</code>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="add-rule">
        <h4>Add New Rule</h4>
        <div className="form-group">
          <input
            type="text"
            placeholder="Rule Name"
            value={newRule.name}
            onChange={e => setNewRule({ ...newRule, name: e.target.value })}
          />
        </div>
        <div className="form-group">
          <input
            type="text"
            placeholder="Pattern"
            value={newRule.pattern}
            onChange={e => setNewRule({ ...newRule, pattern: e.target.value })}
          />
        </div>
        <div className="form-group">
          <input
            type="text"
            placeholder="Replacement"
            value={newRule.replacement}
            onChange={e => setNewRule({ ...newRule, replacement: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={newRule.isRegex}
              onChange={e => setNewRule({ ...newRule, isRegex: e.target.checked })}
            />
            Use Regular Expression
          </label>
        </div>
        <button
          className="primary-button"
          onClick={handleAddRule}
          disabled={!newRule.name || !newRule.pattern || !newRule.replacement}
        >
          Add Rule
        </button>
      </div>
    </div>
  );
};

// Add styles to the existing project.css file
const styles = `
.custom-formatting {
  padding: 1rem;
}

.formatting-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.formatting-header h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 500;
}

.rules-list {
  margin-bottom: 2rem;
}

.rule-item {
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.rule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.rule-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.rule-name {
  font-weight: 500;
}

.rule-details {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.rule-pattern,
.rule-replacement {
  margin-top: 0.25rem;
}

.rule-pattern code,
.rule-replacement code {
  background-color: var(--bg-hover);
  padding: 0.125rem 0.25rem;
  border-radius: 2px;
  font-family: monospace;
}

.add-rule {
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 1rem;
}

.add-rule h4 {
  margin: 0 0 1rem 0;
  font-size: 1rem;
  font-weight: 500;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  user-select: none;
}
`;
