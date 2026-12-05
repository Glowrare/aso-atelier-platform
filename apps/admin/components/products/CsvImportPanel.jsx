'use client';

import { useId } from 'react';
import { Button } from '@aso-atelier/ui';
import BaseInput from '@/components/form/BaseInput';
import Spinner from '@/components/anim/Spinner';

/**
 * Presentation only: the caller supplies messages and event callbacks.
 * @param {{
 *   unavailable?: boolean, busy?: boolean, importDisabled?: boolean,
 *   successMessage?: string, errorMessage?: string,
 *   rowErrors?: { row?: number | null, field?: string, message: string }[],
 *   onFileChange?: import('react').ChangeEventHandler<HTMLInputElement>,
 *   onImport?: () => void,
 * }} props
 */
export default function CsvImportPanel({
  unavailable = true,
  busy = false,
  importDisabled = false,
  successMessage = '',
  errorMessage = '',
  rowErrors = [],
  onFileChange,
  onImport,
}) {
  const id = useId();
  const controlsDisabled = unavailable || busy;

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="mb-8 min-w-0 rounded-xl border border-gray-300 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h2 id={`${id}-heading`} className="font-abel text-2xl text-brand-accessible">
          Bulk product import
        </h2>
        {unavailable && (
          <span className="rounded-full bg-background px-3 py-1 text-sm text-gray-700">
            Coming soon
          </span>
        )}
      </div>
      <p id={`${id}-instructions`} className="mt-2 text-sm text-gray-700">
        Use a supplier CSV with product details and stock quantities.
      </p>
      {unavailable && (
        <p id={`${id}-unavailable`} className="mt-2 text-sm text-gray-700">
          CSV importing is not available yet. Use + Add New or View to manage products.
        </p>
      )}
      <div
        role="group"
        aria-label="CSV import controls"
        aria-busy={busy}
        className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end"
      >
        <BaseInput
          className="min-w-0 flex-1"
          labelText="CSV file"
          name="catalogCsv"
          type="file"
          accept=".csv,text/csv"
          isRequired={false}
          disabled={controlsDisabled}
          aria-describedby={`${id}-instructions${unavailable ? ` ${id}-unavailable` : ''}`}
          changeHandler={controlsDisabled ? undefined : onFileChange}
          inputClassName="min-w-0 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-brand-accessible file:px-3 file:py-2 file:text-white disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accessible"
        />
        <Button
          appearance="admin"
          type="button"
          disabled={controlsDisabled || importDisabled}
          onClick={controlsDisabled || importDisabled ? undefined : onImport}
          className="w-full shrink-0 sm:w-auto disabled:opacity-60"
        >
          {busy ? 'Importing…' : 'Import CSV'}
        </Button>
      </div>
      {busy && (
        <div role="status" className="mt-4 flex items-center text-brand-accessible">
          <span aria-hidden="true"><Spinner /></span>
          Importing CSV…
        </div>
      )}
      {successMessage && (
        <p role="status" className="mt-4 break-words text-green-800">
          {successMessage}
        </p>
      )}
      {(errorMessage || rowErrors.length > 0) && (
        <div role="alert" className="mt-4 break-words rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          <p>{errorMessage || 'Review the following row errors.'}</p>
          {rowErrors.length > 0 && (
            <ul aria-label="CSV row errors" className="mt-2 max-h-48 list-disc space-y-1 overflow-y-auto pl-5 text-sm">
              {rowErrors.map(({ row, field, message }, index) => (
                <li key={index}>
                  <span className="font-medium">
                    {row == null ? 'File' : `Row ${row}`}{field ? ` · ${field}` : ''}:
                  </span>{' '}
                  {message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
