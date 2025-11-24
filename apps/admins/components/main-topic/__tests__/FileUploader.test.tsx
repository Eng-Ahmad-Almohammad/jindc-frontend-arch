import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import FileUploader from '../FileUploader';

jest.mock('next/image', () => {
  const React = require('react');
  const MockImage = React.forwardRef(
    ({ alt, src, fill, unoptimized, ...rest }: any, ref) =>
      React.createElement('img', { alt, src, ref, ...rest })
  );
  MockImage.displayName = 'NextImageMock';
  return {
    __esModule: true,
    default: MockImage,
  };
});

const originalFileReader = global.FileReader;

class MockFileReader {
  public result: string | ArrayBuffer | null = null;
  public onloadend: null | (() => void) = null;

  readAsDataURL(): void {
    this.result = 'data:mock';
    if (this.onloadend) {
      this.onloadend();
    }
  }
}

afterAll(() => {
  global.FileReader = originalFileReader;
});

describe('FileUploader', () => {
  const onFileChange = jest.fn();

  const renderUploader = (
    props?: Partial<React.ComponentProps<typeof FileUploader>>
  ) => {
    return render(
      <FileUploader
        label="Metadata"
        acceptedTypes={['.pdf']}
        maxSizeMB={5}
        file={null}
        onFileChange={onFileChange}
        {...props}
      />
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls onFileChange with selected file when type and size are valid', () => {
    const { container } = renderUploader();

    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const file = new File(['test'], 'document.pdf', {
      type: 'application/pdf',
    });

    fireEvent.change(input, { target: { files: [file] } });

    expect(onFileChange).toHaveBeenLastCalledWith(file);
  });

  it('rejects unsupported file types and shows an error message', () => {
    const { container } = renderUploader({ acceptedTypes: ['.png'] });

    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const file = new File(['test'], 'data.pdf', { type: 'application/pdf' });

    fireEvent.change(input, { target: { files: [file] } });

    expect(onFileChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText('fileUpload.invalidFileType')).toBeInTheDocument();
  });

  it('localizes invalid type errors when locale is Arabic', () => {
    const { container } = renderUploader({
      acceptedTypes: ['.png'],
      locale: 'ar',
    });

    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const file = new File(['test'], 'doc.pdf', { type: 'application/pdf' });

    fireEvent.change(input, { target: { files: [file] } });

    expect(onFileChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText('fileUpload.invalidFileType')).toBeInTheDocument();
  });

  it('localizes invalid size errors when locale is Arabic', () => {
    const { container } = renderUploader({
      acceptedTypes: ['.pdf'],
      locale: 'ar',
      maxSizeMB: 1,
    });

    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const largeFile = new File([new Uint8Array(2 * 1024 * 1024)], 'huge.pdf', {
      type: 'application/pdf',
    });
    fireEvent.change(input, { target: { files: [largeFile] } });
    expect(onFileChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText('fileUpload.invalidFileSize')).toBeInTheDocument();
  });

  it('renders existing file preview and removes it when requested', async () => {
    renderUploader({
      existingFileUrl: 'https://cdn.example.com/files/data_insights.pdf',
    });

    await waitFor(() => {
      expect(screen.getByText('data insights.pdf')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'remove' }));

    expect(onFileChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText('noFileSelected')).toBeInTheDocument();
  });

  it('normalises relative URLs using backend base and displays derived filename', async () => {
    const previousBase = process.env.NEXT_PUBLIC_BASE_BACKEND_API;
    process.env.NEXT_PUBLIC_BASE_BACKEND_API = 'https://api.example.com';

    renderUploader({
      existingFileUrl: '/download/metadata/data_summary--123abc.png',
    });

    await waitFor(() => {
      expect(screen.getByText('data summary.png')).toBeInTheDocument();
    });

    const img = screen.getByRole('img');
    expect(img).toHaveAttribute(
      'src',
      'https://api.example.com/download/metadata/data_summary--123abc.png'
    );

    process.env.NEXT_PUBLIC_BASE_BACKEND_API = previousBase;
  });

  it('renders filenames without extension when derived from download path', async () => {
    renderUploader({
      existingFileUrl: 'https://cdn.example.com/summary--12345',
    });

    await waitFor(() => {
      expect(
        screen.getByText((content) => content.startsWith('summary'))
      ).toBeInTheDocument();
    });
  });

  it('falls back to empty filename when download URL lacks segment', async () => {
    renderUploader({ existingFileUrl: 'https://download//' });

    await waitFor(() => {
      const nameSpan = document.querySelector(
        'span.font-medium.text-brand-primary.break-words.text-center.text-sm.truncate'
      ) as HTMLElement | null;
      expect(nameSpan?.textContent).toBe('');
    });
  });

  it('uses absolute image URLs as-is for existing previews', async () => {
    renderUploader({
      existingFileUrl: 'https://cdn.example.com/images/chart.png',
    });

    await waitFor(() => {
      const img = screen.getByRole('img', { name: 'chart.png' });
      expect(img.getAttribute('src')).toBe(
        'https://cdn.example.com/images/chart.png'
      );
    });
  });

  it('uses relative path when backend base URL is not defined', async () => {
    const previousBase = process.env.NEXT_PUBLIC_BASE_BACKEND_API;
    delete process.env.NEXT_PUBLIC_BASE_BACKEND_API;

    renderUploader({ existingFileUrl: '/images/report.png' });

    await waitFor(() => {
      const img = screen.getByRole('img', { name: 'report.png' });
      expect(img).toHaveAttribute('src', '/images/report.png');
    });

    process.env.NEXT_PUBLIC_BASE_BACKEND_API = previousBase;
  });

  it('rejects files larger than maximum size', () => {
    const largeBuffer = new Uint8Array(2 * 1024 * 1024);
    const bigFile = new File([largeBuffer], 'big-report.pdf', {
      type: 'application/pdf',
    });

    const { container } = renderUploader({ maxSizeMB: 1 });

    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    fireEvent.change(input, { target: { files: [bigFile] } });

    expect(onFileChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText('fileUpload.invalidFileSize')).toBeInTheDocument();
  });

  it('accepts custom file types not in mime map', () => {
    const { container } = renderUploader({ acceptedTypes: ['.bin'] });
    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const file = new File(['data'], 'payload.bin', {
      type: 'application/octet-stream',
    });

    fireEvent.change(input, { target: { files: [file] } });

    expect(onFileChange).toHaveBeenLastCalledWith(file);
  });

  it('handles dropping a valid file', () => {
    renderUploader();

    const dropZone = screen.getByText('noFileSelected')
      .parentElement as HTMLElement;
    const dropped = new File(['drop'], 'dropped.pdf', {
      type: 'application/pdf',
    });

    fireEvent.drop(dropZone, { dataTransfer: { files: [dropped] } });

    expect(onFileChange).toHaveBeenLastCalledWith(dropped);
  });

  it('rejects dropped files with invalid type', () => {
    renderUploader({ acceptedTypes: ['.pdf'] });

    const dropZone = screen.getByText('noFileSelected')
      .parentElement as HTMLElement;
    const dropped = new File(['image'], 'chart.png', { type: 'image/png' });

    fireEvent.drop(dropZone, { dataTransfer: { files: [dropped] } });

    expect(onFileChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText('fileUpload.invalidFileType')).toBeInTheDocument();
  });

  it('rejects dropped files that exceed maximum size', () => {
    renderUploader({ maxSizeMB: 1, acceptedTypes: ['.pdf'] });

    const dropZone = screen.getByText('noFileSelected')
      .parentElement as HTMLElement;
    const largeBuffer = new Uint8Array(2 * 1024 * 1024);
    const dropped = new File([largeBuffer], 'big.pdf', {
      type: 'application/pdf',
    });

    fireEvent.drop(dropZone, { dataTransfer: { files: [dropped] } });

    expect(onFileChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText('fileUpload.invalidFileSize')).toBeInTheDocument();
  });

  it('accepts dropped custom file types not in mime map', () => {
    renderUploader({ acceptedTypes: ['.bin'] });

    const dropZone = screen.getByText('noFileSelected')
      .parentElement as HTMLElement;
    const dropped = new File(['payload'], 'payload.bin', {
      type: 'application/octet-stream',
    });

    fireEvent.drop(dropZone, { dataTransfer: { files: [dropped] } });

    expect(onFileChange).toHaveBeenLastCalledWith(dropped);
  });

  it('reads image files and renders preview thumbnail', async () => {
    const Harness: React.FC = () => {
      const [fileState, setFileState] = React.useState<File | null>(null);

      return (
        <FileUploader
          label="Metadata"
          acceptedTypes={['.png']}
          maxSizeMB={5}
          file={fileState}
          onFileChange={setFileState}
        />
      );
    };

    const { container } = render(<Harness />);
    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const imageFile = new File(['img'], 'photo.png', { type: 'image/png' });

    fireEvent.change(input, { target: { files: [imageFile] } });

    await waitFor(() => {
      const image = screen.getByRole('img', { name: 'photo.png' });
      expect(image.getAttribute('src')).toMatch(/^data:image\/png/);
    });
  });

  it('displays tooltip for long filenames', async () => {
    const longName = 'a-very-long-file-name-that-exceeds-thirty-characters.pdf';
    renderUploader({
      existingFileUrl: `https://cdn.example.com/${longName}`,
    });

    await waitFor(() => {
      expect(
        screen.getByText((content) =>
          content.startsWith('a-very-long-file-name-that-ex')
        )
      ).toBeInTheDocument();
    });
  });

  it('applies error styling for preview mode when error provided', () => {
    renderUploader({
      file: new File(['data'], 'error.pdf', { type: 'application/pdf' }),
      error: 'Upload failed',
    });

    const container = screen.getByText('error.pdf').closest('div')
      ?.parentElement?.parentElement as HTMLElement;
    expect(container.className).toContain('border-red-500');
  });

  it('renders file icon when existing asset is not an image', async () => {
    renderUploader({
      existingFileUrl: 'https://cdn.example.com/docs/report.pdf',
    });

    await waitFor(() => {
      const icon = document.querySelector('svg.lucide-file-text');
      expect(icon).toBeInTheDocument();
    });
  });

  it('derives filename when download segment present in URL', async () => {
    renderUploader({
      existingFileUrl:
        'https://api.example.com/files/reports/download/import_summary--a1b2c3.pdf',
    });

    await waitFor(() => {
      expect(screen.getByText('reports')).toBeInTheDocument();
    });
  });

  it('renders provided error when no internal error exists', () => {
    renderUploader({ error: 'Upload failed' });

    expect(screen.getByText('Upload failed')).toBeInTheDocument();
  });

  it('renders required asterisk when field is mandatory', () => {
    renderUploader({ isRequired: true });

    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('prevents default on drag over for preview and empty states', () => {
    renderUploader({
      file: new File(['content'], 'preview.pdf', { type: 'application/pdf' }),
    });

    const previewContainer = screen.getByText('preview.pdf').closest('div')
      ?.parentElement?.parentElement as HTMLElement;

    const preventPreview = jest.fn();
    const previewEvent = new Event('dragover', {
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(previewEvent, 'preventDefault', {
      value: preventPreview,
    });
    previewContainer.dispatchEvent(previewEvent);
    expect(preventPreview).toHaveBeenCalled();

    renderUploader();
    const emptyContainer = screen.getByText('noFileSelected')
      .parentElement as HTMLElement;
    const preventEmpty = jest.fn();
    const emptyEvent = new Event('dragover', {
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(emptyEvent, 'preventDefault', {
      value: preventEmpty,
    });
    emptyContainer.dispatchEvent(emptyEvent);
    expect(preventEmpty).toHaveBeenCalled();
  });

  it('resets file input value when removing selected file', () => {
    const { container } = renderUploader({
      file: new File(['doc'], 'policy.pdf', { type: 'application/pdf' }),
    });

    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const setSpy = jest.spyOn(input, 'value', 'set');

    fireEvent.click(screen.getByRole('button', { name: 'remove' }));

    expect(onFileChange).toHaveBeenLastCalledWith(null);
    expect(setSpy).toHaveBeenCalledWith('');
  });

  it('propagates null when file input is cleared', () => {
    const { container } = renderUploader();

    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    fireEvent.change(input, { target: { files: null } });

    expect(onFileChange).toHaveBeenLastCalledWith(null);
  });

  it('handles drop events with no files gracefully', () => {
    renderUploader();

    const dropZone = screen.getByText('noFileSelected')
      .parentElement as HTMLElement;
    fireEvent.drop(dropZone, { dataTransfer: { files: [] } });

    expect(onFileChange).toHaveBeenLastCalledWith(null);
  });

  it('handles preview rendering when filename is undefined', () => {
    const mockFile = {
      name: undefined,
      type: 'application/pdf',
    } as unknown as File;

    renderUploader({ file: mockFile });

    const nameSpan = document.querySelector(
      'span.font-medium.text-brand-primary.break-words.text-center.text-sm.truncate'
    ) as HTMLElement | null;
    expect(nameSpan?.textContent).toBe('');
  });
});
