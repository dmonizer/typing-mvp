/**
 * Tests for SoundControls component
 * Tests UI interactions and visual feedback
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SoundControls, SoundToggle, SoundSettings } from '../SoundControls';
import '@testing-library/jest-dom';

// Mock the sound hook
const mockSoundConfig = {
  config: { enabled: true, volume: 0.7 },
  toggleMute: jest.fn(),
  setVolume: jest.fn(),
  setEnabled: jest.fn(),
  testSound: jest.fn().mockResolvedValue(undefined)
};

jest.mock('@/hooks/useSoundEffect', () => ({
  useSoundConfig: () => mockSoundConfig
}));

describe('SoundControls Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSoundConfig.config = { enabled: true, volume: 0.7 };
    mockSoundConfig.toggleMute.mockReturnValue(false);
  });

  describe('SoundControls', () => {
    it('should render with default props', () => {
      render(<SoundControls />);

      expect(screen.getByLabelText('Mute sounds')).toBeInTheDocument();
      expect(screen.getByLabelText('Volume control')).toBeInTheDocument();
    });

    it('should render with different sizes', () => {
      const { rerender } = render(<SoundControls size="sm" />);
      expect(screen.getByLabelText('Mute sounds')).toBeInTheDocument();

      rerender(<SoundControls size="md" />);
      expect(screen.getByLabelText('Mute sounds')).toBeInTheDocument();

      rerender(<SoundControls size="lg" />);
      expect(screen.getByLabelText('Mute sounds')).toBeInTheDocument();
    });

    it('should toggle mute on button click', () => {
      render(<SoundControls />);

      const muteButton = screen.getByLabelText('Mute sounds');
      fireEvent.click(muteButton);

      expect(mockSoundConfig.toggleMute).toHaveBeenCalled();
    });

    it('should show unmute icon when muted', () => {
      mockSoundConfig.config.enabled = false;
      render(<SoundControls />);

      expect(screen.getByLabelText('Unmute sounds')).toBeInTheDocument();
    });

    it('should update volume when slider changes', () => {
      render(<SoundControls />);

      const slider = screen.getByLabelText('Volume control') as HTMLInputElement;
      fireEvent.change(slider, { target: { value: '0.5' } });

      expect(mockSoundConfig.setVolume).toHaveBeenCalledWith(0.5);
    });

    it('should display correct percentage', () => {
      render(<SoundControls />);

      expect(screen.getByText('70%')).toBeInTheDocument();
    });

    it('should disable volume when muted', () => {
      mockSoundConfig.config.enabled = false;
      render(<SoundControls />);

      const slider = screen.getByLabelText('Volume control') as HTMLInputElement;
      expect(slider).toBeDisabled();
    });

    it('should show test sound button in development', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      render(<SoundControls />);

      expect(screen.getByTitle('Test sound')).toBeInTheDocument();

      const testButton = screen.getByTitle('Test sound');
      fireEvent.click(testButton);

      expect(mockSoundConfig.testSound).toHaveBeenCalled();

      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('SoundToggle', () => {
    it('should render as a minimal toggle button', () => {
      render(<SoundToggle />);

      expect(screen.getByLabelText('Mute sounds')).toBeInTheDocument();
      expect(screen.queryByLabelText('Volume control')).not.toBeInTheDocument();
    });

    it('should toggle mute state', () => {
      render(<SoundToggle />);

      const button = screen.getByLabelText('Mute sounds');
      fireEvent.click(button);

      expect(mockSoundConfig.toggleMute).toHaveBeenCalled();
    });

    it('should display different icons for muted/unmuted states', () => {
      const { rerender } = render(<SoundToggle />);

      expect(screen.getByTestId('sound-on-icon')).toBeInTheDocument();

      mockSoundConfig.config.enabled = false;
      rerender(<SoundToggle />);

      expect(screen.getByTestId('sound-off-icon')).toBeInTheDocument();
    });
  });

  describe('SoundSettings', () => {
    it('should render comprehensive settings', () => {
      render(<SoundSettings />);

      expect(screen.getByText('Sound Effects')).toBeInTheDocument();
      expect(screen.getByText('Enabled')).toBeInTheDocument();
      expect(screen.getByText('Volume Level')).toBeInTheDocument();
      expect(screen.getByText('Play Test Sound')).toBeInTheDocument();
    });

    it('should toggle sound on/off', () => {
      render(<SoundSettings />);

      const toggleButton = screen.getByText('Enabled');
      fireEvent.click(toggleButton);

      expect(mockSoundConfig.toggleMute).toHaveBeenCalled();
    });

    it('should show disabled state when muted', () => {
      mockSoundConfig.config.enabled = false;
      render(<SoundSettings />);

      expect(screen.getByText('Disabled')).toBeInTheDocument();
    });

    it('should update volume from slider', () => {
      render(<SoundSettings />);

      const slider = screen.getByLabelText('Volume level') as HTMLInputElement;
      fireEvent.change(slider, { target: { value: '0.4' } });

      expect(mockSoundConfig.setVolume).toHaveBeenCalledWith(0.4);
    });

    it('should disable test button when muted', () => {
      mockSoundConfig.config.enabled = false;
      render(<SoundSettings />);

      const testButton = screen.getByText('Play Test Sound');
      expect(testButton).toBeDisabled();
    });

    it('should test sound when button clicked', async () => {
      render(<SoundSettings />);

      const testButton = screen.getByText('Play Test Sound');
      fireEvent.click(testButton);

      await waitFor(() => {
        expect(mockSoundConfig.testSound).toHaveBeenCalled();
      });
    });

    it('should work in compact mode', () => {
      render(<SoundSettings compact={true} />);

      expect(screen.getByText('Sound Effects')).toBeInTheDocument();
    });
  });

  describe('Responsive Design', () => {
    it('should adapt to different screen sizes', () => {
      const { rerender } = render(<SoundControls size="sm" />);

      rerender(<SoundControls size="md" />);
      expect(screen.getByLabelText('Mute sounds')).toHaveClass('w-8 h-8');

      rerender(<SoundControls size="lg" />);
      expect(screen.getByLabelText('Mute sounds')).toHaveClass('w-10 h-10');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      render(<SoundControls />);

      expect(screen.getByLabelText('Mute sounds')).toHaveAttribute('aria-label');
      expect(screen.getByLabelText('Volume control')).toHaveAttribute('aria-label');
    });

    it('should be keyboard navigable', () => {
      render(<SoundControls />);

      const muteButton = screen.getByLabelText('Mute sounds');
      muteButton.focus();
      fireEvent.keyPress(muteButton, { key: 'Enter', code: 'Enter' });

      expect(mockSoundConfig.toggleMute).toHaveBeenCalled();
    });
  });

  describe('Styling', () => {
    it('should accept custom className', () => {
      render(<SoundControls className="custom-class" />);

      const container = screen.getByTestId('sound-controls-container') || screen.getByLabelText('Mute sounds').parentElement?.parentElement;
      expect(container?.querySelector('.custom-class')).toBeInTheDocument();
    });
  });
});