"use client";

import * as React from "react";

import { cn } from "./utils";
import { cva, type VariantProps } from "class-variance-authority";

// Container variants (wrapper around <table>)
const tableContainerVariants = cva(
  "relative w-full overflow-x-auto rounded-md border-light-grey border",
  {
    variants: {
      variant: {
        default: "",
        // Bordered, rounded, scrollable container used by data matrices
        borderedScrollable:
          "scrollbar-thin scrollbar-thumb-light-grey scrollbar-track-transparent border-light-grey overflow-x-auto overflow-y-visible rounded-md border",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

// <table> element variants
const tableElementVariants = cva("w-full caption-bottom text-sm", {
  variants: {
    variant: {
      default: "",
      fixed: "min-w-max table-fixed",
      // Auto-sizing table that adjusts column widths based on content
      auto: "w-full table-auto",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

// <th> variants for common layouts
const tableHeadVariants = cva(
  "text-black h-10 whitespace-nowrap text-left align-middle font-medium [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-body-main [&:not(:last-child)]:border-r [&:not(:last-child)]:border-light-grey",
  {
    variants: {
      variant: {
        default: "p-6",
        // Sticky first column for matrix-style headers
        matrixMetric:
          "border-light-grey z-10 w-[120px] min-w-[120px] max-w-[120px] border-r bg-sky-50 lg:sticky lg:left-0 lg:w-[184px] lg:min-w-[184px] lg:max-w-[184px] px-6 py-4",
        // Value columns for matrix-style headers
        matrixValue:
          "w-[100px] min-w-[100px] max-w-[100px] bg-sky-50 lg:w-[130px] lg:min-w-[130px] lg:max-w-[130px] px-6 py-4",
        // Screener-specific variants with auto-sizing
        screenerMetric:
          "border-light-grey z-10 w-[220px] min-w-[220px] max-w-[220px] border-r bg-sky-50 lg:sticky lg:left-0 px-6 py-3",
        screenerValue: "min-w-[132px] w-auto bg-sky-50 px-6 py-3",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

// <td> variants for common layouts
const tableCellVariants = cva(
  "whitespace-normal break-words [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] [&:not(:last-child)]:border-r [&:not(:last-child)]:border-light-grey text-darker-grey text-body-main font-normal py-8 px-6",
  {
    variants: {
      variant: {
        default: "",
        // Sticky first column for matrix-style cells
        matrixMetric:
          "border-light-grey z-10 w-[120px] min-w-[120px] max-w-[120px] border-r bg-white lg:sticky lg:left-0 lg:w-[184px] lg:min-w-[184px] lg:max-w-[184px] px-6 py-4",
        // Value columns for matrix-style cells
        matrixValue:
          "w-[100px] min-w-[100px] max-w-[100px] bg-white lg:w-[130px] lg:min-w-[130px] lg:max-w-[130px] px-6 py-4",
        // Screener-specific variants with auto-sizing
        screenerMetric:
          "border-light-grey z-10 w-[220px] min-w-[220px] max-w-[220px] border-r bg-white lg:sticky lg:left-0 px-6 py-4",
        screenerValue: "min-w-[132px] w-auto bg-white px-6 py-4",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Table({
  className,
  containerClassName,
  containerRef,
  variant,
  containerVariant,
  ...props
}: React.ComponentProps<"table"> &
  VariantProps<typeof tableElementVariants> & {
    containerClassName?: string;
    containerRef?: React.Ref<HTMLDivElement>;
    containerVariant?: VariantProps<typeof tableContainerVariants>["variant"];
  }) {
  return (
    <div
      data-slot="table-container"
      className={cn(
        tableContainerVariants({ variant: containerVariant ?? "default" }),
        containerClassName
      )}
      ref={containerRef}
    >
      <table
        data-slot="table"
        className={cn(
          tableElementVariants({ variant: variant ?? "default" }),
          className
        )}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("bg-highlight-sky [&_tr]:border-b", className)}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "bg-muted/50 border-t font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "hover:bg-muted/50 data-[state=selected]:bg-muted border-light-grey border-b transition-colors",
        className
      )}
      {...props}
    />
  );
}

function TableHead({
  className,
  variant,
  ...props
}: React.ComponentProps<"th"> & VariantProps<typeof tableHeadVariants>) {
  return (
    <th
      data-slot="table-head"
      className={cn(tableHeadVariants({ variant }), className)}
      {...props}
    />
  );
}

function TableCell({
  className,
  variant,
  ...props
}: React.ComponentProps<"td"> & VariantProps<typeof tableCellVariants>) {
  return (
    <td
      data-slot="table-cell"
      className={cn(tableCellVariants({ variant }), className)}
      {...props}
    />
  );
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("text-muted-foreground mt-4 text-sm", className)}
      {...props}
    />
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
};
