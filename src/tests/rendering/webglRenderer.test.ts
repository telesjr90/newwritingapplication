import { WebGLRenderer } from '../../rendering/webglRenderer';

// Mock WebGL context and canvas
const mockGL = {
    VERTEX_SHADER: 'VERTEX_SHADER',
    FRAGMENT_SHADER: 'FRAGMENT_SHADER',
    ARRAY_BUFFER: 'ARRAY_BUFFER',
    STATIC_DRAW: 'STATIC_DRAW',
    FLOAT: 'FLOAT',
    DEPTH_TEST: 'DEPTH_TEST',
    BLEND: 'BLEND',
    SRC_ALPHA: 'SRC_ALPHA',
    ONE_MINUS_SRC_ALPHA: 'ONE_MINUS_SRC_ALPHA',
    COLOR_BUFFER_BIT: 'COLOR_BUFFER_BIT',
    DEPTH_BUFFER_BIT: 'DEPTH_BUFFER_BIT',
    LINK_STATUS: 'LINK_STATUS',
    COMPILE_STATUS: 'COMPILE_STATUS',
    ACTIVE_ATTRIBUTES: 'ACTIVE_ATTRIBUTES',
    ACTIVE_UNIFORMS: 'ACTIVE_UNIFORMS',

    enable: jest.fn(),
    disable: jest.fn(),
    blendFunc: jest.fn(),
    viewport: jest.fn(),
    createShader: jest.fn(() => ({})),
    shaderSource: jest.fn(),
    compileShader: jest.fn(),
    getShaderParameter: jest.fn(() => true),
    getShaderInfoLog: jest.fn(),
    createProgram: jest.fn(() => ({})),
    attachShader: jest.fn(),
    linkProgram: jest.fn(),
    getProgramParameter: jest.fn(() => true),
    getProgramInfoLog: jest.fn(),
    useProgram: jest.fn(),
    getActiveAttrib: jest.fn(() => ({ name: 'testAttribute' })),
    getActiveUniform: jest.fn(() => ({ name: 'testUniform' })),
    getAttribLocation: jest.fn(() => 0),
    getUniformLocation: jest.fn(() => ({})),
    createBuffer: jest.fn(() => ({})),
    bindBuffer: jest.fn(),
    bufferData: jest.fn(),
    enableVertexAttribArray: jest.fn(),
    vertexAttribPointer: jest.fn(),
    uniform1f: jest.fn(),
    uniform2f: jest.fn(),
    uniform3f: jest.fn(),
    uniform4f: jest.fn(),
    uniformMatrix4fv: jest.fn(),
    clearColor: jest.fn(),
    clear: jest.fn(),
    drawArrays: jest.fn(),
    drawElements: jest.fn(),
    deleteProgram: jest.fn()
};

const mockCanvas = {
    getContext: jest.fn(() => mockGL),
    width: 0,
    height: 0
};

describe('WebGLRenderer', () => {
    let renderer: WebGLRenderer;

    beforeEach(() => {
        jest.clearAllMocks();
        renderer = new WebGLRenderer(mockCanvas as unknown as HTMLCanvasElement, {
            width: 800,
            height: 600
        });
    });

    afterEach(() => {
        renderer.dispose();
    });

    it('should initialize WebGL context', () => {
        expect(mockCanvas.getContext).toHaveBeenCalledWith('webgl', expect.any(Object));
        expect(mockGL.enable).toHaveBeenCalledWith(mockGL.DEPTH_TEST);
        expect(mockGL.enable).toHaveBeenCalledWith(mockGL.BLEND);
        expect(mockGL.viewport).toHaveBeenCalledWith(0, 0, 800, 600);
    });

    it('should create shader program', () => {
        const vertexShader = `
            attribute vec4 position;
            void main() {
                gl_Position = position;
            }
        `;

        const fragmentShader = `
            precision mediump float;
            void main() {
                gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0);
            }
        `;

        const program = renderer.createShaderProgram(
            'test',
            vertexShader,
            fragmentShader
        );

        expect(mockGL.createShader).toHaveBeenCalledTimes(2);
        expect(mockGL.createProgram).toHaveBeenCalled();
        expect(mockGL.attachShader).toHaveBeenCalledTimes(2);
        expect(mockGL.linkProgram).toHaveBeenCalled();
        expect(program.attributes.size).toBeGreaterThan(0);
        expect(program.uniforms.size).toBeGreaterThan(0);
    });

    it('should set attributes', () => {
        const vertexData = new Float32Array([
            -1, -1,
             1, -1,
             1,  1,
            -1,  1
        ]);

        renderer.createShaderProgram(
            'test',
            'vertex shader source',
            'fragment shader source'
        );
        renderer.useProgram('test');
        renderer.setAttribute('position', vertexData, 2);

        expect(mockGL.createBuffer).toHaveBeenCalled();
        expect(mockGL.bindBuffer).toHaveBeenCalledWith(
            mockGL.ARRAY_BUFFER,
            expect.any(Object)
        );
        expect(mockGL.bufferData).toHaveBeenCalledWith(
            mockGL.ARRAY_BUFFER,
            vertexData,
            mockGL.STATIC_DRAW
        );
        expect(mockGL.enableVertexAttribArray).toHaveBeenCalled();
        expect(mockGL.vertexAttribPointer).toHaveBeenCalled();
    });

    it('should set uniforms', () => {
        renderer.createShaderProgram(
            'test',
            'vertex shader source',
            'fragment shader source'
        );
        renderer.useProgram('test');

        renderer.setUniform1f('float', 1.0);
        renderer.setUniform2f('vec2', 1.0, 2.0);
        renderer.setUniform3f('vec3', 1.0, 2.0, 3.0);
        renderer.setUniform4f('vec4', 1.0, 2.0, 3.0, 4.0);
        renderer.setUniformMatrix4fv('matrix', new Float32Array(16));

        expect(mockGL.uniform1f).toHaveBeenCalled();
        expect(mockGL.uniform2f).toHaveBeenCalled();
        expect(mockGL.uniform3f).toHaveBeenCalled();
        expect(mockGL.uniform4f).toHaveBeenCalled();
        expect(mockGL.uniformMatrix4fv).toHaveBeenCalled();
    });

    it('should handle drawing operations', () => {
        renderer.clear(0, 0, 0, 1);
        expect(mockGL.clearColor).toHaveBeenCalledWith(0, 0, 0, 1);
        expect(mockGL.clear).toHaveBeenCalled();

        renderer.drawArrays(0, 0, 4);
        expect(mockGL.drawArrays).toHaveBeenCalledWith(0, 0, 4);

        renderer.drawElements(0, 6, 0, 0);
        expect(mockGL.drawElements).toHaveBeenCalledWith(0, 6, 0, 0);
    });

    it('should handle resize operations', () => {
        renderer.resize(1024, 768);
        expect(mockCanvas.width).toBe(1024);
        expect(mockCanvas.height).toBe(768);
        expect(mockGL.viewport).toHaveBeenCalledWith(0, 0, 1024, 768);
    });

    it('should track FPS', () => {
        // Simulate multiple frames
        for (let i = 0; i < 60; i++) {
            renderer.drawArrays(0, 0, 4);
        }

        const fps = renderer.getFPS();
        expect(fps).toBeGreaterThan(0);
    });

    it('should clean up resources on dispose', () => {
        renderer.createShaderProgram(
            'test1',
            'vertex shader source',
            'fragment shader source'
        );
        renderer.createShaderProgram(
            'test2',
            'vertex shader source',
            'fragment shader source'
        );

        renderer.dispose();

        expect(mockGL.deleteProgram).toHaveBeenCalledTimes(2);
    });

    it('should throw error for invalid shader program', () => {
        mockGL.getProgramParameter.mockReturnValueOnce(false);
        mockGL.getProgramInfoLog.mockReturnValueOnce('Shader link error');

        expect(() => {
            renderer.createShaderProgram(
                'test',
                'invalid vertex shader',
                'invalid fragment shader'
            );
        }).toThrow('Failed to link shader program: Shader link error');
    });

    it('should throw error for missing shader program', () => {
        expect(() => {
            renderer.useProgram('non-existent');
        }).toThrow('Shader program "non-existent" not found');
    });

    it('should throw error for missing attribute', () => {
        renderer.createShaderProgram(
            'test',
            'vertex shader source',
            'fragment shader source'
        );
        renderer.useProgram('test');

        mockGL.getAttribLocation.mockReturnValueOnce(-1);

        expect(() => {
            renderer.setAttribute('non-existent', new Float32Array(4), 2);
        }).toThrow('Attribute "non-existent" not found');
    });
}); 