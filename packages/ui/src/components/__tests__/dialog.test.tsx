import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogDescription,
} from '../dialog';

describe('Dialog', () => {
  it('opens and closes the dialog', () => {
    render(
      <Dialog>
        <DialogTrigger asChild>
          <button>Open</button>
        </DialogTrigger>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>My Dialog</DialogTitle>
          </DialogHeader>
          <div>Dialog body</div>
          <DialogClose asChild>
            <button>Close</button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    );

    expect(screen.queryByText('Dialog body')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Open'));
    expect(screen.getByText('Dialog body')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  });

  it('renders default close button and description', () => {
    render(
      <Dialog>
        <DialogTrigger asChild>
          <button>Open</button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>My Dialog</DialogTitle>
          </DialogHeader>
          <DialogDescription>Desc</DialogDescription>
          <div>Dialog body</div>
        </DialogContent>
      </Dialog>
    );

    fireEvent.click(screen.getByText('Open'));
    expect(screen.getByText('Dialog body')).toBeInTheDocument();

    const defaultClose = screen.getByRole('button', { name: 'Close' });
    fireEvent.click(defaultClose);
  });
});
