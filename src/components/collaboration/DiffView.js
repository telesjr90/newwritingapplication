"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiffView = void 0;
const react_1 = __importDefault(require("react"));
const diff_1 = require("diff");
const DiffView = ({ original, modified }) => {
    const changes = (0, diff_1.diffLines)(JSON.stringify(original, null, 2), JSON.stringify(modified, null, 2));
    return (<div className="font-mono text-sm">
      {changes.map((change, index) => (<div key={index} className={`${change.added ? 'bg-green-50 text-green-800' :
                change.removed ? 'bg-red-50 text-red-800' :
                    'text-gray-600'} whitespace-pre-wrap`}>
          {change.value.split('\n').map((line, lineIndex) => (<div key={lineIndex} className="py-1">
              <span className="select-none w-6 inline-block opacity-50">
                {change.added ? '+' : change.removed ? '-' : ' '}
              </span>
              {line}
            </div>))}
        </div>))}
    </div>);
};
exports.DiffView = DiffView;
