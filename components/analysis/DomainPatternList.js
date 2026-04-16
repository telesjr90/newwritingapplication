"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainPatternList = void 0;
const react_1 = __importDefault(require("react"));
const novo_elements_1 = require("novo-elements");
const DomainPatternList = ({ patterns, antiPatterns }) => {
    return (<div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-2">Detected Patterns</h3>
        <novo_elements_1.NovoList>
          {patterns.map(pattern => (<novo_elements_1.NovoListItem key={pattern.id}>
              <novo_elements_1.NovoIcon name="check_circle" color="success"/>
              <div>
                <novo_elements_1.NovoText bold>{pattern.name}</novo_elements_1.NovoText>
                <novo_elements_1.NovoText>{pattern.description}</novo_elements_1.NovoText>
              </div>
            </novo_elements_1.NovoListItem>))}
        </novo_elements_1.NovoList>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-2">Anti-Patterns</h3>
        <novo_elements_1.NovoList>
          {antiPatterns.map(pattern => (<novo_elements_1.NovoListItem key={pattern.id}>
              <novo_elements_1.NovoIcon name="warning" color="warning"/>
              <div>
                <novo_elements_1.NovoText bold>{pattern.name}</novo_elements_1.NovoText>
                <novo_elements_1.NovoText>{pattern.description}</novo_elements_1.NovoText>
                <novo_elements_1.NovoText color="info">Remediation: {pattern.remediation}</novo_elements_1.NovoText>
              </div>
            </novo_elements_1.NovoListItem>))}
        </novo_elements_1.NovoList>
      </div>
    </div>);
};
exports.DomainPatternList = DomainPatternList;
