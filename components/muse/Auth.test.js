"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const Auth_1 = __importDefault(require("./Auth"));
const firebaseConfig_1 = require("../../firebaseConfig");
// Mock Firebase Authentication
jest.mock('../../firebaseConfig', () => ({
    auth: {
        createUserWithEmailAndPassword: jest.fn(),
        signInWithEmailAndPassword: jest.fn(),
    },
}));
describe('Auth', () => {
    it('renders the Auth component', () => {
        (0, test_utils_1.render)(<Auth_1.default />);
        expect(test_utils_1.screen.getByText('Sign In')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Email')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Password')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Sign In')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Switch to Sign Up')).toBeInTheDocument();
    });
    it('allows users to sign up', async () => {
        firebaseConfig_1.auth.createUserWithEmailAndPassword.mockResolvedValueOnce({ user: {} });
        (0, test_utils_1.render)(<Auth_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Email'), { target: { value: 'test@example.com' } });
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Password'), { target: { value: 'password123' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Sign Up'));
        expect(firebaseConfig_1.auth.createUserWithEmailAndPassword).toHaveBeenCalledWith('test@example.com', 'password123');
    });
    it('allows users to sign in', async () => {
        firebaseConfig_1.auth.signInWithEmailAndPassword.mockResolvedValueOnce({ user: {} });
        (0, test_utils_1.render)(<Auth_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Email'), { target: { value: 'test@example.com' } });
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Password'), { target: { value: 'password123' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Sign In'));
        expect(firebaseConfig_1.auth.signInWithEmailAndPassword).toHaveBeenCalledWith('test@example.com', 'password123');
    });
    it('displays an error message on sign up failure', async () => {
        firebaseConfig_1.auth.createUserWithEmailAndPassword.mockRejectedValueOnce(new Error('Sign up failed'));
        (0, test_utils_1.render)(<Auth_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Email'), { target: { value: 'test@example.com' } });
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Password'), { target: { value: 'password123' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Sign Up'));
        expect(await test_utils_1.screen.findByText('Sign up failed')).toBeInTheDocument();
    });
    it('displays an error message on sign in failure', async () => {
        firebaseConfig_1.auth.signInWithEmailAndPassword.mockRejectedValueOnce(new Error('Sign in failed'));
        (0, test_utils_1.render)(<Auth_1.default />);
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Email'), { target: { value: 'test@example.com' } });
        test_utils_1.fireEvent.change(test_utils_1.screen.getByPlaceholderText('Password'), { target: { value: 'password123' } });
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Sign In'));
        expect(await test_utils_1.screen.findByText('Sign in failed')).toBeInTheDocument();
    });
    it('switches between sign up and sign in', () => {
        (0, test_utils_1.render)(<Auth_1.default />);
        test_utils_1.fireEvent.click(test_utils_1.screen.getByText('Switch to Sign Up'));
        expect(test_utils_1.screen.getByText('Sign Up')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Switch to Sign In')).toBeInTheDocument();
    });
});
