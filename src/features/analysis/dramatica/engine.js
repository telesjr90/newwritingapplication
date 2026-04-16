"use strict";
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DramaticaEngine = void 0;
const performance_1 = require('../../../src/components/viz/charts');
const logger_1 = require('../../../src/components/viz/charts');
let DramaticaEngine = (() => {
    var _a;
    let _instanceExtraInitializers = [];
    let _analyze_decorators;
    return _a = class DramaticaEngine {
            constructor() {
                this.throughlineAnalyzer = __runInitializers(this, _instanceExtraInitializers);
                this.throughlineAnalyzer = new ThroughlineAnalyzer();
                this.structureAnalyzer = new StructureAnalyzer();
            }
            async analyze(text) {
                try {
                    const startTime = Date.now();
                    const [throughlines, structure] = await Promise.all([
                        this.analyzeThroughlines(text),
                        this.analyzeStructure(text)
                    ]);
                    return {
                        throughlines,
                        structure,
                        elements: await this.extractNarrativeElements(text),
                        metadata: {
                            version: '1.0',
                            timestamp: new Date().toISOString(),
                            processingTime: Date.now() - startTime
                        }
                    };
                }
                catch (error) {
                    logger_1.logger.error('Dramatica analysis failed', { error });
                    throw new DramaticaAnalysisError('Analysis failed', error);
                }
            }
            async analyzeThroughlines(text) {
                return this.throughlineAnalyzer.analyze(text);
            }
            async analyzeStructure(text) {
                return this.structureAnalyzer.analyze(text);
            }
            async extractNarrativeElements(text) {
                // Implementation for narrative elements extraction
                return {
                    themes: [],
                    conflicts: [],
                    resolutions: []
                };
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _analyze_decorators = [(0, performance_1.performanceMonitor)('dramatica-analysis')];
            __esDecorate(_a, null, _analyze_decorators, { kind: "method", name: "analyze", static: false, private: false, access: { has: obj => "analyze" in obj, get: obj => obj.analyze }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a;
})();
exports.DramaticaEngine = DramaticaEngine;
