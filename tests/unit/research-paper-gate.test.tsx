import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('@/components/shared/TextReveal', () => ({
  TextReveal: ({ children }: { children: React.ReactNode }) => <h1>{children}</h1>,
}));
vi.mock('@/components/shared/Reveal', () => ({
  Reveal: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock('@/components/shared/CtaPanel', () => ({ CtaPanel: () => null }));
vi.mock('@/components/pages/research/ShareLinks', () => ({ ShareLinks: () => null }));

import { PaperDownloadButton } from '@/components/pages/research/PaperDownloadButton';
import { ResearchDetailPage } from '@/components/pages/research/ResearchDetailPage';
import { STUDIES } from '@/components/pages/research/studies';
import './freeze-gsap';

const HREF = 'https://example.com/paper.pdf';
const openSpy = vi.fn();

beforeEach(() => {
  document.body.style.overflow = '';
  openSpy.mockReset();
  vi.stubGlobal('open', openSpy);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function openDialog() {
  const user = userEvent.setup();
  render(<PaperDownloadButton label="Download research paper" href={HREF} />);
  const button = screen.getByRole('button', { name: 'Download research paper' });
  await user.click(button);
  return { user, button };
}

describe('PaperDownloadButton and dialog', () => {
  it('opens a modal dialog and moves focus to the email field', async () => {
    await openDialog();
    const dialog = screen.getByRole('dialog', { name: 'Get the research paper' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Enter your email and the PDF opens in a new tab.')).toBeInTheDocument();
    const input = screen.getByLabelText('Email address');
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('type', 'email');
    expect(input).toHaveAttribute('inputmode', 'email');
    expect(input).toHaveAttribute('autocomplete', 'email');
    expect(input).toHaveAttribute('placeholder', 'name@example.com');
    expect(screen.getByRole('button', { name: 'Open research paper' })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('shows the empty error, then the invalid error, and clears it on typing', async () => {
    const { user } = await openDialog();
    await user.click(screen.getByRole('button', { name: 'Open research paper' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your email address');
    expect(screen.getByLabelText('Email address')).toHaveAttribute('aria-invalid', 'true');
    await user.type(screen.getByLabelText('Email address'), 'name@');
    expect(screen.queryByRole('alert')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Open research paper' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address, like name@example.com');
    expect(openSpy).not.toHaveBeenCalled();
  });

  it('opens the PDF once in a new tab on a valid email and shows the success view', async () => {
    const { user } = await openDialog();
    await user.type(screen.getByLabelText('Email address'), 'name@example.com');
    await user.click(screen.getByRole('button', { name: 'Open research paper' }));
    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(openSpy).toHaveBeenCalledWith(HREF, '_blank', 'noopener,noreferrer');
    expect(screen.getByRole('dialog', { name: 'Your research paper is open in a new tab' })).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'Open PDF' });
    expect(link).toHaveAttribute('href', HREF);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    // The X button and the Close button in the panel are both named Close.
    expect(screen.getAllByRole('button', { name: 'Close' })).toHaveLength(2);
  });

  it('closes on Escape, restores scroll and returns focus to the button', async () => {
    const { user, button } = await openDialog();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body.style.overflow).toBe('');
    expect(button).toHaveFocus();
  });

  it('closes with the X button and returns focus to the button', async () => {
    const { user, button } = await openDialog();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(button).toHaveFocus();
  });

  it('closes with the Close button in the success view', async () => {
    const { user } = await openDialog();
    await user.type(screen.getByLabelText('Email address'), 'name@example.com');
    await user.click(screen.getByRole('button', { name: 'Open research paper' }));
    await user.click(screen.getAllByRole('button', { name: 'Close' }).find((b) => b.textContent === 'Close')!);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('keeps Tab inside the dialog', async () => {
    const { user } = await openDialog();
    const dialog = screen.getByRole('dialog');
    for (let i = 0; i < 6; i++) {
      await user.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
    for (let i = 0; i < 6; i++) {
      await user.tab({ shift: true });
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
  });

  it('closes when the backdrop is pressed but not when the panel is', async () => {
    const { user } = await openDialog();
    await user.pointer({ keys: '[MouseLeft]', target: screen.getByRole('dialog') });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.pointer({ keys: '[MouseLeft]', target: screen.getByRole('dialog').parentElement! });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('ResearchDetailPage hero button', () => {
  it('renders a dialog button for the gated 24-week study', () => {
    render(<ResearchDetailPage study={STUDIES[0]} />);
    expect(screen.getByRole('button', { name: 'Download research paper' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Download research paper/ })).toBeNull();
  });

  it.each(STUDIES.slice(1).map((s) => [s.pill, s] as const))('keeps the plain external link for %s', (_n, study) => {
    render(<ResearchDetailPage study={study} />);
    const link = screen.getByRole('link', { name: study.button.label });
    expect(link).toHaveAttribute('href', study.button.href);
    expect(link).toHaveAttribute('target', '_blank');
    expect(screen.queryByRole('button', { name: study.button.label })).toBeNull();
  });
});
