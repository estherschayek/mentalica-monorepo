import { render, fireEvent } from '@testing-library/react';
import { useFlowBuilderState } from './useFlowBuilderState';

describe('useFlowBuilderState', () => {
    test('should close sidebar on Escape key press', () => {
        const { result } = renderHook(() => useFlowBuilderState());
        const { setShowSideBar, showSideBar } = result.current;

        // Initially, the sidebar should be shown
        setShowSideBar(true);
        expect(showSideBar).toBe(true);

        // Simulate Escape key press
        fireEvent.keyDown(window, { key: 'Escape' });

        // Sidebar should be closed
        expect(showSideBar).toBe(false);
    });
});