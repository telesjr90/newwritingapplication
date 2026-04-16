import { logger } from '../logging/config';
import { performanceMonitor } from '../performance/monitor';

interface RenderOptions {
    width: number;
    height: number;
    antialias?: boolean;
    alpha?: boolean;
    preserveDrawingBuffer?: boolean;
}

interface ShaderProgram {
    program: WebGLProgram;
    attributes: Map<string, number>;
    uniforms: Map<string, WebGLUniformLocation>;
}

export class WebGLRenderer {
    private gl: WebGLRenderingContext;
    private canvas: HTMLCanvasElement;
    private shaderPrograms: Map<string, ShaderProgram>;
    private currentProgram: ShaderProgram | null;
    private frameCount: number;
    private lastFrameTime: number;
    private fps: number;

    constructor(canvas: HTMLCanvasElement, options: RenderOptions) {
        this.canvas = canvas;
        this.shaderPrograms = new Map();
        this.currentProgram = null;
        this.frameCount = 0;
        this.lastFrameTime = performance.now();
        this.fps = 0;

        const contextOptions: WebGLContextAttributes = {
            antialias: options.antialias ?? true,
            alpha: options.alpha ?? true,
            preserveDrawingBuffer: options.preserveDrawingBuffer ?? false
        };

        const gl = canvas.getContext('webgl', contextOptions);
        if (!gl) {
            throw new Error('WebGL not supported');
        }

        this.gl = gl;
        this.initializeRenderer(options);
    }

    private initializeRenderer(options: RenderOptions): void {
        const measurementId = 'renderer-initialization';
        performanceMonitor.startMeasurement(measurementId);

        try {
            this.canvas.width = options.width;
            this.canvas.height = options.height;
            this.gl.viewport(0, 0, options.width, options.height);

            // Enable necessary WebGL features
            this.gl.enable(this.gl.DEPTH_TEST);
            this.gl.enable(this.gl.BLEND);
            this.gl.blendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA);

            logger.info('WebGL renderer initialized', {
                width: options.width,
                height: options.height,
                antialias: options.antialias
            });

        } catch (error) {
            logger.error('Renderer initialization error', { error });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    createShaderProgram(
        name: string,
        vertexShaderSource: string,
        fragmentShaderSource: string
    ): ShaderProgram {
        const measurementId = `create-shader-${name}`;
        performanceMonitor.startMeasurement(measurementId);

        try {
            const vertexShader = this.createShader(
                this.gl.VERTEX_SHADER,
                vertexShaderSource
            );
            const fragmentShader = this.createShader(
                this.gl.FRAGMENT_SHADER,
                fragmentShaderSource
            );

            const program = this.gl.createProgram();
            if (!program) {
                throw new Error('Failed to create shader program');
            }

            this.gl.attachShader(program, vertexShader);
            this.gl.attachShader(program, fragmentShader);
            this.gl.linkProgram(program);

            if (!this.gl.getProgramParameter(program, this.gl.LINK_STATUS)) {
                const info = this.gl.getProgramInfoLog(program);
                throw new Error(`Failed to link shader program: ${info}`);
            }

            const shaderProgram: ShaderProgram = {
                program,
                attributes: this.getAttributes(program),
                uniforms: this.getUniforms(program)
            };

            this.shaderPrograms.set(name, shaderProgram);
            
            logger.debug('Shader program created', { name });
            
            return shaderProgram;

        } catch (error) {
            logger.error('Shader program creation error', { error, name });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private createShader(type: number, source: string): WebGLShader {
        const shader = this.gl.createShader(type);
        if (!shader) {
            throw new Error('Failed to create shader');
        }

        this.gl.shaderSource(shader, source);
        this.gl.compileShader(shader);

        if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
            const info = this.gl.getShaderInfoLog(shader);
            throw new Error(`Failed to compile shader: ${info}`);
        }

        return shader;
    }

    private getAttributes(program: WebGLProgram): Map<string, number> {
        const attributes = new Map<string, number>();
        const numAttributes = this.gl.getProgramParameter(
            program,
            this.gl.ACTIVE_ATTRIBUTES
        );

        for (let i = 0; i < numAttributes; i++) {
            const info = this.gl.getActiveAttrib(program, i);
            if (info) {
                attributes.set(
                    info.name,
                    this.gl.getAttribLocation(program, info.name)
                );
            }
        }

        return attributes;
    }

    private getUniforms(program: WebGLProgram): Map<string, WebGLUniformLocation> {
        const uniforms = new Map<string, WebGLUniformLocation>();
        const numUniforms = this.gl.getProgramParameter(
            program,
            this.gl.ACTIVE_UNIFORMS
        );

        for (let i = 0; i < numUniforms; i++) {
            const info = this.gl.getActiveUniform(program, i);
            if (info) {
                const location = this.gl.getUniformLocation(program, info.name);
                if (location) {
                    uniforms.set(info.name, location);
                }
            }
        }

        return uniforms;
    }

    useProgram(name: string): void {
        const program = this.shaderPrograms.get(name);
        if (!program) {
            throw new Error(`Shader program "${name}" not found`);
        }

        this.gl.useProgram(program.program);
        this.currentProgram = program;
    }

    setAttribute(
        name: string,
        data: Float32Array,
        size: number,
        normalized = false,
        stride = 0,
        offset = 0
    ): void {
        if (!this.currentProgram) {
            throw new Error('No shader program in use');
        }

        const location = this.currentProgram.attributes.get(name);
        if (location === undefined) {
            throw new Error(`Attribute "${name}" not found`);
        }

        const buffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, buffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, data, this.gl.STATIC_DRAW);

        this.gl.enableVertexAttribArray(location);
        this.gl.vertexAttribPointer(
            location,
            size,
            this.gl.FLOAT,
            normalized,
            stride,
            offset
        );
    }

    setUniform1f(name: string, value: number): void {
        this.setUniform(name, (location) => {
            this.gl.uniform1f(location, value);
        });
    }

    setUniform2f(name: string, x: number, y: number): void {
        this.setUniform(name, (location) => {
            this.gl.uniform2f(location, x, y);
        });
    }

    setUniform3f(name: string, x: number, y: number, z: number): void {
        this.setUniform(name, (location) => {
            this.gl.uniform3f(location, x, y, z);
        });
    }

    setUniform4f(name: string, x: number, y: number, z: number, w: number): void {
        this.setUniform(name, (location) => {
            this.gl.uniform4f(location, x, y, z, w);
        });
    }

    setUniformMatrix4fv(name: string, data: Float32Array): void {
        this.setUniform(name, (location) => {
            this.gl.uniformMatrix4fv(location, false, data);
        });
    }

    private setUniform(
        name: string,
        setter: (location: WebGLUniformLocation) => void
    ): void {
        if (!this.currentProgram) {
            throw new Error('No shader program in use');
        }

        const location = this.currentProgram.uniforms.get(name);
        if (!location) {
            throw new Error(`Uniform "${name}" not found`);
        }

        setter(location);
    }

    clear(r = 0, g = 0, b = 0, a = 1): void {
        this.gl.clearColor(r, g, b, a);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    }

    drawArrays(mode: number, first: number, count: number): void {
        const measurementId = 'draw-arrays';
        performanceMonitor.startMeasurement(measurementId);

        try {
            this.gl.drawArrays(mode, first, count);
            this.updateFPS();

        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    drawElements(mode: number, count: number, type: number, offset: number): void {
        const measurementId = 'draw-elements';
        performanceMonitor.startMeasurement(measurementId);

        try {
            this.gl.drawElements(mode, count, type, offset);
            this.updateFPS();

        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private updateFPS(): void {
        this.frameCount++;
        const currentTime = performance.now();
        const elapsed = currentTime - this.lastFrameTime;

        if (elapsed >= 1000) {
            this.fps = (this.frameCount * 1000) / elapsed;
            this.frameCount = 0;
            this.lastFrameTime = currentTime;

            logger.debug('FPS update', { fps: this.fps });
        }
    }

    getFPS(): number {
        return this.fps;
    }

    resize(width: number, height: number): void {
        this.canvas.width = width;
        this.canvas.height = height;
        this.gl.viewport(0, 0, width, height);
    }

    dispose(): void {
        // Delete shader programs
        this.shaderPrograms.forEach(program => {
            this.gl.deleteProgram(program.program);
        });
        this.shaderPrograms.clear();

        logger.info('WebGL renderer disposed');
    }
} 