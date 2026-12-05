import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import CsvImportPanel from './CsvImportPanel';

test('starts unavailable with labelled native CSV controls and no active callbacks', async () => {
  const user = userEvent.setup();
  const onFileChange = vi.fn();
  const onImport = vi.fn();
  render(<CsvImportPanel onFileChange={onFileChange} onImport={onImport} />);
  expect(screen.getByRole('region', { name: 'Bulk product import' })).toBeInTheDocument();
  expect(screen.getByText('Coming soon')).toBeInTheDocument();
  const input = screen.getByLabelText('CSV file');
  expect(input).toHaveAttribute('type', 'file');
  expect(input).toHaveAttribute('accept', '.csv,text/csv');
  expect(input).toHaveAccessibleDescription(/CSV importing is not available yet/);
  expect(input).toBeDisabled();
  const button = screen.getByRole('button', { name: 'Import CSV' });
  expect(button).toHaveAttribute('type', 'button');
  expect(button).toBeDisabled();
  await user.upload(input, new File(['sample'], 'sample.csv', { type: 'text/csv' }));
  await user.click(button);
  expect(onFileChange).not.toHaveBeenCalled();
  expect(onImport).not.toHaveBeenCalled();
});

test('enabled presentation forwards native selection and button events only', async () => {
  const user = userEvent.setup();
  const onFileChange = vi.fn();
  const onImport = vi.fn();
  const file = new File(['sample'], 'sample.csv', { type: 'text/csv' });
  render(<CsvImportPanel unavailable={false} onFileChange={onFileChange} onImport={onImport} />);
  const input = screen.getByLabelText('CSV file');
  await user.upload(input, file);
  expect(onFileChange).toHaveBeenCalledTimes(1);
  expect(onFileChange.mock.calls[0][0].target).toBe(input);
  expect(input.files[0]).toBe(file);
  await user.click(screen.getByRole('button', { name: 'Import CSV' }));
  expect(onImport).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Coming soon')).not.toBeInTheDocument();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('caller can disable just the action while leaving file selection available', () => {
  render(<CsvImportPanel unavailable={false} importDisabled />);
  expect(screen.getByLabelText('CSV file')).toBeEnabled();
  expect(screen.getByRole('button', { name: 'Import CSV' })).toBeDisabled();
});

test('busy presentation announces progress and prevents further events', async () => {
  const user = userEvent.setup();
  const onImport = vi.fn();
  render(<CsvImportPanel unavailable={false} busy onImport={onImport} />);
  expect(screen.getByRole('group', { name: 'CSV import controls' })).toHaveAttribute('aria-busy', 'true');
  expect(screen.getByRole('status')).toHaveTextContent('Importing CSV…');
  expect(screen.getByLabelText('CSV file')).toBeDisabled();
  const button = screen.getByRole('button', { name: 'Importing…' });
  expect(button).toBeDisabled();
  await user.click(button);
  expect(onImport).not.toHaveBeenCalled();
});

test('success feedback is announced as plain text', () => {
  render(<CsvImportPanel unavailable={false} successMessage={'Saved <sample> & café'} />);
  expect(screen.getByRole('status')).toHaveTextContent('Saved <sample> & café');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(screen.queryByText('sample', { selector: 'sample' })).not.toBeInTheDocument();
});

test('errors display supplied file and row details without interpreting their content', () => {
  render(<CsvImportPanel unavailable={false} errorMessage="Please review the file." rowErrors={[
    { row: null, field: 'file', message: 'Example file feedback' },
    { row: 3, field: 'price', message: '<img src=x> & other details' },
  ]} />);
  const alert = screen.getByRole('alert');
  expect(alert).toHaveTextContent('Please review the file.');
  const rows = within(alert).getAllByRole('listitem');
  expect(rows).toHaveLength(2);
  expect(rows[0]).toHaveTextContent('File · file: Example file feedback');
  expect(rows[1]).toHaveTextContent('Row 3 · price: <img src=x> & other details');
  expect(within(alert).queryByRole('img')).not.toBeInTheDocument();
});

test('row feedback remains visible when no summary is supplied', () => {
  render(<CsvImportPanel rowErrors={[{ row: 2, message: 'Example detail' }]} />);
  expect(screen.getByRole('alert')).toHaveTextContent('Review the following row errors.');
  expect(screen.getByRole('listitem')).toHaveTextContent('Row 2: Example detail');
});
