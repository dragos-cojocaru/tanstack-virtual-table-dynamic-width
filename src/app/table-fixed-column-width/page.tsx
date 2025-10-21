"use client";

import {
  Table,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/table";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/components/utils";
import OrdersTableBody from "./OrdersTableBody";

interface InnerOrdersTabProps {
  className?: string;
}

// Define types for the order data
interface OrderData {
  symbol: string;
  orderType: string;
  lots: number;
  openPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
  openTime: string;
  expirationTime: string;
  ticket: number;
  digits: number;
}

// Memoized cell components to prevent unnecessary re-renders
const AssetCell = memo(({ symbol }: { symbol: string }) => (
  <div className="flex gap-2">
    <div className="shrink-0">
      <div className="size-11 rounded-full bg-gray-200 flex items-center justify-center text-2xs font-semibold">
        {symbol.slice(0, 3).toUpperCase()}
      </div>
    </div>

    {/* Company name and ticker symbol stacked vertically */}
    <div className="flex flex-col">
      <div className="text-h6 text-deep-indigo hover:text-sky-blue truncate transition-colors">
        <div className="items-start hover:text-inherit">{symbol}</div>
      </div>
      <div className="text-body-xs text-grey font-normal">{symbol}</div>
    </div>
  </div>
));
AssetCell.displayName = "AssetCell";

const OrderTypeCell = memo(({ orderType }: { orderType: string }) => (
  <span>{String(orderType)}</span>
));
OrderTypeCell.displayName = "OrderTypeCell";

const VolumeCell = memo(({ lots }: { lots: number }) => (
  <span className="font-inter-tabular">{lots}</span>
));
VolumeCell.displayName = "VolumeCell";

const PriceCell = memo(
  ({ price, digits }: { price?: number; digits: number }) => (
    <span className="font-inter-tabular">
      {price ? price.toFixed(digits) : "-"}
    </span>
  )
);
PriceCell.displayName = "PriceCell";

const ExpirationCell = memo(
  ({ expirationTime }: { expirationTime: string }) => {
    if (
      !expirationTime ||
      expirationTime.startsWith("0001-01-01") ||
      expirationTime === "1970-01-01T00:00:00"
    ) {
      return <span>GTC</span>;
    }

    const utcDate = new Date(
      expirationTime + (expirationTime.includes("Z") ? "" : "Z")
    );

    return (
      <span>
        {new Intl.DateTimeFormat("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }).format(utcDate)}
      </span>
    );
  }
);
ExpirationCell.displayName = "ExpirationCell";

const OpenTimeCell = memo(({ openTime }: { openTime: string }) => {
  if (!openTime) return <span>-</span>;

  const utcDate = new Date(openTime + (openTime.includes("Z") ? "" : "Z"));

  return (
    <span>
      {new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(utcDate)}
    </span>
  );
});
OpenTimeCell.displayName = "OpenTimeCell";

const ActionsCell = memo(
  ({
    order,
    onModify,
    onClose,
  }: {
    order: OrderData;
    onModify: (order: OrderData) => void;
    onClose: (ticket: number) => void;
  }) => (
    <div className="flex items-center gap-4">
      <button
        type="button"
        className="p-2 hover:bg-gray-100 rounded"
        onClick={() => onModify(order)}
        title="Modify Order"
      >
        <svg
          className="w-5 h-5 text-blue-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
      </button>

      <button
        type="button"
        className="p-2 hover:bg-gray-100 rounded"
        onClick={() => onClose(order.ticket)}
        title="Cancel Order"
      >
        <svg
          className="w-5 h-5 text-red-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  )
);
ActionsCell.displayName = "ActionsCell";

const InnerOrdersTab = ({ className }: InnerOrdersTabProps) => {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const isLoadingOrders = false; // Placeholder

  // Generate mock orders data
  const generateMockOrders = (): OrderData[] => {
    const symbols = [
      "EURUSD",
      "GBPUSD",
      "USDJPY",
      "AUDUSD",
      "USDCAD",
      "NZDUSD",
      "EURGBP",
      "EURJPY",
      "GBPJPY",
      "AUDCAD",
    ];
    const orderTypes = [
      "Buy",
      "Sell",
      "Buy Limit",
      "Sell Limit",
      "Buy Stop",
      "Sell Stop",
    ];

    return Array.from({ length: 50 }, (_, i) => {
      const symbol = symbols[i % symbols.length];
      const orderType = orderTypes[i % orderTypes.length];
      const lots = Math.round((Math.random() * 10 + 0.1) * 100) / 100; // Random lots between 0.1 and 10
      const basePrice = Math.random() * 2 + 1; // Random price between 1 and 3
      const openPrice = Math.round(basePrice * 10000) / 10000;
      const stopLoss = openPrice - Math.random() * 0.01;
      const takeProfit = openPrice + Math.random() * 0.02;

      const now = new Date();
      const openTime = new Date(
        now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000
      ); // Within last 7 days
      const expirationTime = new Date(
        now.getTime() + Math.random() * 30 * 24 * 60 * 60 * 1000
      ); // Within next 30 days

      return {
        symbol,
        orderType,
        lots,
        openPrice,
        stopLoss: Math.round(stopLoss * 10000) / 10000,
        takeProfit: Math.round(takeProfit * 10000) / 10000,
        openTime: openTime.toISOString(),
        expirationTime: expirationTime.toISOString(),
        ticket: 1000000 + i,
        digits: 4,
      };
    });
  };

  useEffect(() => {
    setOrders(generateMockOrders());
  }, []);

  // Placeholder functions
  const handleModifyOrder = (order: OrderData) => {
    console.log("Modify order:", order);
  };

  const handleCancelOrder = (ticket: number) => {
    console.log("Cancel order:", ticket);
  };

  const columns: ColumnDef<OrderData>[] = useMemo(
    () => [
      {
        accessorKey: "asset",
        header: "Asset",
        cell: ({ row }) => <AssetCell symbol={row.original.symbol!} />,
      },
      {
        accessorKey: "orderType",
        header: "Order Type",
        cell: ({ row }) => (
          <OrderTypeCell orderType={row.getValue("orderType")} />
        ),
      },
      {
        accessorKey: "lots",
        header: "Volume",
        cell: ({ row }) => <VolumeCell lots={row.getValue("lots")} />,
      },
      {
        accessorKey: "openPrice",
        header: "Open Price",
        cell: ({ row }) => (
          <PriceCell
            price={row.original.openPrice}
            digits={row.original.digits}
          />
        ),
      },
      {
        accessorKey: "stopLoss",
        header: "S/L",
        cell: ({ row }) => (
          <PriceCell
            price={row.original.stopLoss}
            digits={row.original.digits}
          />
        ),
      },
      {
        accessorKey: "takeProfit",
        header: "T/P",
        cell: ({ row }) => (
          <PriceCell
            price={row.original.takeProfit}
            digits={row.original.digits}
          />
        ),
      },
      {
        accessorKey: "expirationTime",
        header: "Expiration Time (local time)",
        cell: ({ row }) => (
          <ExpirationCell expirationTime={row.getValue("expirationTime")} />
        ),
      },
      {
        accessorKey: "openTime",
        header: "Open Date (local time)",
        cell: ({ row }) => <OpenTimeCell openTime={row.getValue("openTime")} />,
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <ActionsCell
            order={row.original}
            onModify={handleModifyOrder}
            onClose={handleCancelOrder}
          />
        ),
      },
    ],
    // Remove all dependencies - callbacks are stable and components handle their own data

    []
  );

  const table = useReactTable({
    data: orders,
    columns,
    getCoreRowModel: getCoreRowModel(),
    defaultColumn: {
      size: 150, //starting column size
      minSize: 50,
      maxSize: 500,
    },
  });

  const tableContainerRef = useRef<HTMLDivElement>(null);

  // No additional logic needed for now

  return (
    <div className={cn("@container", className)}>
      <Table
        containerRef={tableContainerRef}
        containerClassName="max-h-200 relative overflow-auto"
      >
        <TableHeader
          style={{
            position: "sticky",
            top: 0,
            zIndex: 1,
          }}
          className="bg-purple-500"
        >
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow
              key={headerGroup.id}
              style={{ display: "flex", width: "100%" }}
            >
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead
                    key={header.id}
                    className="h-auto"
                    style={{
                      display: "flex",
                      width: header.getSize(),
                      textWrap: "wrap",
                    }}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <OrdersTableBody
          table={table}
          columns={columns}
          isLoading={isLoadingOrders}
          tableContainerRef={tableContainerRef}
        />
      </Table>
    </div>
  );
};

export default memo(InnerOrdersTab);
