# Shared UI components

`@aso-atelier/ui` is a private React 18 workspace package for the storefront and admin applications. It exports source modules that Next.js transpiles; no separate bundler or publishing step is required. React is a peer dependency.

```jsx
import { Button, FormField } from '@aso-atelier/ui';

<Button appearance="admin" variant="secondary" onClick={addColour}>
  Add colour
</Button>
<FormField label="Price" name="price" value={price}
  onChange={event => setPrice(event.target.value)} />
```

## Button

`appearance` accepts `storefront` (default) or `admin`. `variant` accepts `primary` (default) or `secondary`. Storefront buttons retain uppercase text; admin buttons retain normal casing. Existing application CSS variables supply brand colours, and both Tailwind configurations scan this package's source.

The default `type` is `button`. Pass `type="submit"` for form submission. Native attributes, events, `disabled`, children and a merging `className` are supported. Keyboard focus has a visible outline. Callers own loading labels and business state.

## FormField

`label` is associated with an explicit `id` or a stable generated ID. Explicit IDs must be unique. `hideLabel` visually hides the label while retaining its accessible name. Admin checkboxes retain their existing layout classes.

`className` styles the wrapper; `inputClassName` merges input classes. `required` defaults to false. Native attributes and events, including `name`, `value`, `checked`, `defaultChecked`, `onChange` and `readOnly`, pass through without value or event conversion. Controlled inputs remain caller-controlled; zero and blank values are preserved.

`invalid` marks the input invalid. With both `invalid` and `errorMessage`, the error is linked through `aria-describedby`, preserving caller-supplied description IDs. Without a message, an invalid field retains its border and invalid state without adding an error description.

## Existing application adapters

Both apps retain their existing `StyledButton`, `AltStyledButton` and `BaseInput` imports. Adapters select the application appearance and preserve legacy prop names.

Legacy buttons map `isSubmitBtn`, `isDisabled`, `clickHandler` and `btnText`; submit mode intentionally omits `clickHandler`. Legacy fields preserve `isRequired=true`. The storefront retains its value-derived fallback name and label-derived placeholder. The admin adapter forwards native overrides after mapped defaults. Shared component prop names are reserved.

The `cn` helper is internal to this package and combines clsx 2.1.1 with tailwind-merge 2.6.0 for Tailwind 3. Catalog declarations remain editor-only in their own package.

## Tests and verification

Run from the repository root:

```powershell
corepack.cmd pnpm test:components --project workspace
corepack.cmd pnpm test:components --project admin
corepack.cmd pnpm test:components
```

The workspace project has ten tests: three Button, five FormField and two cn tests. The admin project also checks legacy submit-handler behavior and the existing product editor regressions. The complete suite includes the storefront Spinner tests.

The root Vitest configuration supplies JSX transformation, jsdom, DOM matchers and cleanup. Component tests need no Firebase, MinIO or payment services. Browser smoke checks complement these tests by checking actual styles, keyboard focus, login and product-form interactions. Stop development servers before running independent production builds against the same applications.
