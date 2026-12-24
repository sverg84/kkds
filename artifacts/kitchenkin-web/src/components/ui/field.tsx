"use client";

/**
 * Field — form-field composition primitives.
 *
 * Wrap the control in `FieldControl` (or spread `useFieldControlProps()`) and
 * Field wires the accessibility for you: `FieldLabel` gets `htmlFor`, and the
 * control gets `aria-describedby` (pointing at `FieldDescription` and a
 * non-empty `FieldError`) plus `aria-invalid` when the Field is `invalid`.
 * Explicit `id` / `htmlFor` / `aria-*` props still win.
 *
 * Use FieldTitle for non-label headings inside horizontal fields (e.g. beside
 * Switch). FieldError accepts either `children` or an `errors` array of
 * `{ message?: string }`.
 */

import * as React from "react";
import { useMemo } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "#lib/utils";
import { Label } from "#components/ui/label";
import { Separator } from "#components/ui/separator";

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "flex flex-col gap-6 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className,
      )}
      {...props}
    />
  );
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "mb-3 font-medium data-[variant=label]:text-sm data-[variant=legend]:text-base",
        className,
      )}
      {...props}
    />
  );
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-7 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4",
        className,
      )}
      {...props}
    />
  );
}

const fieldVariants = cva(
  "group/field flex w-full gap-3 data-[invalid=true]:text-destructive-text",
  {
    variants: {
      orientation: {
        vertical: "flex-col *:w-full [&>.sr-only]:w-auto",
        horizontal:
          "flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
        responsive:
          "flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
      },
    },
    defaultVariants: {
      orientation: "vertical",
    },
  },
);

interface FieldContextValue {
  descriptionId: string;
  errorId: string;
  defaultControlId: string;
  controlId: string | undefined;
  setControlId: (id: string | undefined) => void;
  hasDescription: boolean;
  setHasDescription: (value: boolean) => void;
  hasError: boolean;
  setHasError: (value: boolean) => void;
  invalid: boolean;
}

const FieldContext = React.createContext<FieldContextValue | null>(null);

/** Returns the enclosing Field's wiring, or `null` outside a Field. */
function useFieldContext() {
  return React.useContext(FieldContext);
}

function Field({
  className,
  orientation = "vertical",
  invalid,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof fieldVariants> & {
    /**
     * Marks the field invalid: sets `data-invalid` for styling and
     * `aria-invalid` on the wired control. `data-invalid="true"` is still
     * honoured for backward compatibility.
     */
    invalid?: boolean;
  }) {
  const baseId = React.useId();
  const [controlId, setControlId] = React.useState<string | undefined>();
  const [hasDescription, setHasDescription] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);
  const dataInvalid = (props as { "data-invalid"?: unknown })["data-invalid"];
  const isInvalid = invalid ?? (dataInvalid === true || dataInvalid === "true");

  const context = useMemo<FieldContextValue>(
    () => ({
      descriptionId: `${baseId}-description`,
      errorId: `${baseId}-error`,
      defaultControlId: `${baseId}-control`,
      controlId,
      setControlId,
      hasDescription,
      setHasDescription,
      hasError,
      setHasError,
      invalid: isInvalid,
    }),
    [baseId, controlId, hasDescription, hasError, isInvalid],
  );

  return (
    <FieldContext.Provider value={context}>
      <div
        data-slot="field"
        data-orientation={orientation}
        data-invalid={isInvalid || undefined}
        className={cn(fieldVariants({ orientation }), className)}
        {...props}
      />
    </FieldContext.Provider>
  );
}

type FieldControlAriaProps = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
};

/**
 * Returns `id`, `aria-describedby`, and `aria-invalid` for the enclosing
 * Field's control, merged with any explicit values you pass. Use it when the
 * control cannot be wrapped in `FieldControl`. Outside a Field it returns the
 * props unchanged.
 */
function useFieldControlProps<T extends FieldControlAriaProps>(props: T): T {
  const field = useFieldContext();
  const id = props.id ?? field?.defaultControlId;
  const setControlId = field?.setControlId;

  React.useEffect(() => {
    if (!setControlId) return;
    setControlId(id);
    return () => setControlId(undefined);
  }, [setControlId, id]);

  if (!field) return props;

  const describedBy = [
    props["aria-describedby"],
    field.hasDescription ? field.descriptionId : undefined,
    field.hasError ? field.errorId : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    ...props,
    id,
    "aria-describedby": describedBy || undefined,
    "aria-invalid": props["aria-invalid"] ?? (field.invalid || undefined),
  };
}

/**
 * FieldControl — slot that wires a control into its Field.
 *
 * Renders an `<input>` by default; pass `render={<Textarea />}`,
 * `render={<Input />}`, or any element that accepts `id` and `aria-*` props.
 */
function FieldControl({ render, ...props }: useRender.ComponentProps<"input">) {
  const wired = useFieldControlProps(props);
  return useRender({
    defaultTagName: "input",
    render,
    props: mergeProps<"input">(
      { "data-slot": "field-control" } as object,
      wired,
    ),
  });
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn(
        "group/field-content flex flex-1 flex-col gap-1 leading-snug",
        className,
      )}
      {...props}
    />
  );
}

function FieldLabel({
  className,
  htmlFor,
  ...props
}: React.ComponentProps<typeof Label>) {
  const field = useFieldContext();
  return (
    <Label
      data-slot="field-label"
      htmlFor={htmlFor ?? field?.controlId}
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50 has-data-checked:border-primary/30 has-data-checked:bg-primary/5 has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border *:data-[slot=field]:p-3 dark:has-data-checked:border-primary/20 dark:has-data-checked:bg-primary/10",
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-label"
      className={cn(
        "flex w-fit items-center gap-2 text-sm font-medium group-data-[disabled=true]/field:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function FieldDescription({
  className,
  id,
  ...props
}: React.ComponentProps<"p">) {
  const field = useFieldContext();
  const setHasDescription = field?.setHasDescription;

  React.useEffect(() => {
    if (!setHasDescription) return;
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p
      id={id ?? field?.descriptionId}
      data-slot="field-description"
      className={cn(
        "text-left text-sm leading-normal font-normal text-muted-foreground group-has-data-horizontal/field:text-balance [[data-variant=legend]+&]:-mt-1.5",
        "last:mt-0 nth-last-2:-mt-1",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary-text",
        className,
      )}
      {...props}
    />
  );
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  children?: React.ReactNode;
}) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        "relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2",
        className,
      )}
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children && (
        <span
          className="relative mx-auto block w-fit bg-background px-2 text-muted-foreground"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      )}
    </div>
  );
}

/**
 * FieldError — validation message for the enclosing Field.
 *
 * Inside a Field it stays mounted as an empty, visually hidden polite live
 * region, so messages that appear later are announced without interrupting
 * (and server-rendered errors do not fire like `role="alert"` would). Keep it
 * rendered and toggle its content rather than mounting it conditionally.
 */
function FieldError({
  className,
  children,
  errors,
  id,
  ...props
}: React.ComponentProps<"div"> & {
  errors?: Array<{ message?: string } | undefined>;
}) {
  const content = useMemo(() => {
    if (children) {
      return children;
    }

    if (!errors?.length) {
      return null;
    }

    const uniqueErrors = [
      ...new Map(errors.map((error) => [error?.message, error])).values(),
    ];

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message;
    }

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map(
          (error, index) =>
            error?.message && <li key={index}>{error.message}</li>,
        )}
      </ul>
    );
  }, [children, errors]);

  const field = useFieldContext();
  const setHasError = field?.setHasError;
  const hasContent = Boolean(content);

  React.useEffect(() => {
    if (!setHasError) return;
    setHasError(hasContent);
    return () => setHasError(false);
  }, [setHasError, hasContent]);

  if (!hasContent && !field) {
    return null;
  }

  return (
    <div
      id={id ?? field?.errorId}
      aria-live="polite"
      data-slot="field-error"
      className={cn(
        "text-sm font-normal text-destructive-text",
        !hasContent && "sr-only",
        className,
      )}
      {...props}
    >
      {content}
    </div>
  );
}

export {
  Field,
  FieldControl,
  useFieldControlProps,
  useFieldContext,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
};
