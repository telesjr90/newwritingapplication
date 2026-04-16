"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetAnalysis = exports.performStandardAnalysis = void 0;
const toolkit_1 = require("@reduxjs/toolkit");
const apiService_1 = require("../services/apiService");
// Define the async thunk for standard analysis
exports.performStandardAnalysis = (0, toolkit_1.createAsyncThunk)('analysis/performStandard', async (request, { rejectWithValue }) => {
    try {
        const apiService = apiService_1.APIService.getInstance();
        const response = await apiService.dramaticaAnalysis(request);
        return response;
    }
    catch (error) {
        return rejectWithValue(error.message);
    }
});
const initialState = {
    data: null,
    loading: false,
    error: null
};
const analysisSlice = (0, toolkit_1.createSlice)({
    name: 'analysis',
    initialState,
    reducers: {
        resetAnalysis: (state) => {
            state.data = null;
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(exports.performStandardAnalysis.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
            .addCase(exports.performStandardAnalysis.fulfilled, (state, action) => {
            state.loading = false;
            state.data = action.payload;
        })
            .addCase(exports.performStandardAnalysis.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });
    }
});
exports.resetAnalysis = analysisSlice.actions.resetAnalysis;
exports.default = analysisSlice.reducer;
