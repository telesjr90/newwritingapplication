"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventList = void 0;
const react_1 = __importDefault(require("react"));
const EventList = ({ events, onClear }) => {
    return (<div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b flex justify-between items-center">
        <h3 className="font-medium">Event Log</h3>
        <button onClick={onClear} className="text-sm text-red-600 hover:text-red-700">
          Clear Events
        </button>
      </div>
      <div className="divide-y max-h-[600px] overflow-auto">
        {events.map((event, index) => (<div key={index} className="p-4 hover:bg-gray-50">
            <div className="flex justify-between">
              <span className="font-medium">{event.type}</span>
              <span className="text-sm text-gray-500">
                {new Date(event.timestamp).toLocaleString()}
              </span>
            </div>
            {event.data && (<pre className="mt-2 text-sm bg-gray-50 p-2 rounded overflow-auto">
                {JSON.stringify(event.data, null, 2)}
              </pre>)}
          </div>))}
      </div>
    </div>);
};
exports.EventList = EventList;
