import { TableBody, TableCell, TableRow } from "../../components/table";
import { ColumnDef, flexRender, Table } from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import React from "react";

interface OrdersTableBodyProps {
  tableContainerRef: React.RefObject<HTMLDivElement | null>;
  table: Table<any>;
  columns: ColumnDef<any>[];
  isLoading: boolean;
}

const OrdersTableBody = ({
  tableContainerRef,
  table,
  columns,
  isLoading,
}: OrdersTableBodyProps) => {
  const { rows } = table.getRowModel();

  // Important: Keep the row virtualizer in the lowest component possible to avoid unnecessary re-renders.
  const rowVirtualizer = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: rows.length,
    estimateSize: () => 80, //estimate row height for accurate scrollbar dragging
    getScrollElement: () => tableContainerRef.current,
    // measure dynamic row height, except in firefox because it measures table border height incorrectly
    measureElement:
      typeof window !== "undefined" &&
      navigator.userAgent.indexOf("Firefox") === -1
        ? (element) => element?.getBoundingClientRect().height
        : undefined,
    overscan: 10,
  });

  return (
    <TableBody
      style={{
        height: `${rowVirtualizer.getTotalSize()}px`, //tells scrollbar how big the table is
        position: "relative", //needed for absolute positioning of rows
      }}
    >
      {isLoading && (
        <TableRow>
          <TableCell colSpan={columns.length} className="h-12 text-center">
            Loading...
          </TableCell>
        </TableRow>
      )}
      {!isLoading && table.getRowModel().rows?.length
        ? rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const row = rows[virtualRow.index];

            if (!row) return null;

            return (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
                data-index={virtualRow.index} //needed for dynamic row height measurement
                ref={(node) => rowVirtualizer.measureElement(node)} //measure dynamic row height
                style={{
                  display: "flex",
                  position: "absolute",
                  transform: `translateY(${virtualRow.start}px)`, //this should always be a `style` as it changes on scroll
                  width: "100%",
                }}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    style={{
                      display: "flex",
                      width: cell.column.getSize(),
                    }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            );
          })
        : !isLoading && (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-12 text-center">
                No pending orders
              </TableCell>
            </TableRow>
          )}
    </TableBody>
  );
};

export default OrdersTableBody;
