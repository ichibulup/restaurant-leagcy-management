"use client"

import React, { useMemo, useState } from "react"
import { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import {
  DataTable,
  DataTableColumnHeader,
  DataTableSortButton
} from "@/components/element/data-table"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/element/badge"
import { StatsBox } from "@/components/element/stats-box"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { IngredientDataColumn, InventoryBalance, InventoryTransaction, InventoryTransactionType, StatsBoxProps } from "@/lib/interfaces"
import { useGetAllInventoryItemsQuery, useGetInventoryBalancesQuery, useGetInventoryTransactionsQuery } from "@/state/api"
import { formatNumber, formatDate, unwrapApiData } from "@/lib/utils/formatters"
import { getInventoryUnitLabel } from "@/lib/utils/renderers"
import { cn } from "@/lib/utils"
import { useRestaurant } from "@/hooks/use-organization"
import { ArrowDownToLine, ArrowUpFromLine, CalendarIcon, CheckCircle, Package2, Package, XCircle } from "lucide-react"

type InventoryBalanceOverviewRow = {
  id: string
  name: string
  description?: string
  unit: string
  previousQuantity: number
  totalQuantity: number
  totalReceived: number
  totalIssued: number
  totalAdjusted: number
}

const toNumber = (value: unknown) => {
  const parsed = typeof value === "number" ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

const toDate = (value: unknown) => {
  if (value instanceof Date) return value
  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value)
    if (!Number.isNaN(parsed.getTime())) return parsed
  }
  return null
}

const getDayBounds = (date: Date) => {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)

  const nextDay = new Date(start)
  nextDay.setDate(nextDay.getDate() + 1)

  return { start, nextDay }
}

export default function InventoryBalanceListPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const { restaurant } = useRestaurant()
  const restaurantId = restaurant?.id
  const currentDate = new Date()
  const { data: inventoryItemsRaw = [], refetch: refetchItems } = useGetAllInventoryItemsQuery() // restaurantId ? { restaurantId, page: 1, limit: 1000 } : { page: 1, limit: 1000 }
  const { data: balancesRaw = [], refetch: refetchBalances } = useGetInventoryBalancesQuery({ restaurantId })
  const { data: transactionsRaw = [], refetch: refetchTransactions } = useGetInventoryTransactionsQuery({ restaurantId })

  const inventoryItems = useMemo(
    () => unwrapApiData<IngredientDataColumn[]>(inventoryItemsRaw) ?? [],
    [inventoryItemsRaw]
  )
  const balances = useMemo(
    () => unwrapApiData<InventoryBalance[]>(balancesRaw) ?? [],
    [balancesRaw]
  )
  const transactions = useMemo(
    () => unwrapApiData<InventoryTransaction[]>(transactionsRaw) ?? [],
    [transactionsRaw]
  )

  const rows = useMemo<InventoryBalanceOverviewRow[]>(() => {
    const { start, nextDay } = getDayBounds(selectedDate)
    const previousQuantityByItemId = new Map<string, number>()
    const currentQuantityByItemId = new Map<string, number>()
    const transactionTotalsByItemId = new Map<
      string,
      { totalQuantity: number; totalReceived: number; totalIssued: number; totalAdjusted: number }
    >()

    for (const balance of balances) {
      const itemId = balance?.inventoryItemId
      if (!itemId) continue

      const balanceDate = toDate(balance.balanceDate)
      if (!balanceDate) continue

      const closingBalance = toNumber(balance.closingBalance)

      if (balanceDate < start) {
        const previousQuantity = previousQuantityByItemId.get(itemId) ?? 0
        previousQuantityByItemId.set(itemId, previousQuantity + closingBalance)
      }

      if (balanceDate < nextDay) {
        const currentQuantity = currentQuantityByItemId.get(itemId) ?? 0
        currentQuantityByItemId.set(itemId, currentQuantity + closingBalance)
      }
    }

    for (const transaction of transactions) {
      const itemId = transaction?.inventoryItemId
      if (!itemId) continue

      const transactionDate = toDate(transaction.createdAt)
      if (!transactionDate || transactionDate < start || transactionDate >= nextDay) continue

      const current = transactionTotalsByItemId.get(itemId) ?? {
        totalQuantity: 0,
        totalReceived: 0,
        totalIssued: 0,
        totalAdjusted: 0,
      }

      const quantity = toNumber(transaction.quantity)

      switch (transaction.type) {
        case InventoryTransactionType.purchase:
        case InventoryTransactionType.return:
          current.totalReceived += Math.abs(quantity)
          break
        case InventoryTransactionType.usage:
        case InventoryTransactionType.waste:
        case InventoryTransactionType.transfer:
          current.totalIssued += Math.abs(quantity)
          break
        case InventoryTransactionType.adjustment:
          current.totalAdjusted += quantity
          break
        default:
          if (quantity >= 0) {
            current.totalReceived += quantity
          } else {
            current.totalIssued += Math.abs(quantity)
          }
      }

      transactionTotalsByItemId.set(itemId, current)
    }

    return inventoryItems
      .map((item) => {
        const total = transactionTotalsByItemId.get(item.id)
        return {
          id: item.id,
          name: item.name,
          description: item.description ?? undefined,
          unit: item.unit,
          previousQuantity: previousQuantityByItemId.get(item.id) ?? 0,
          totalQuantity: currentQuantityByItemId.get(item.id) ?? 0,
          totalReceived: total?.totalReceived ?? 0,
          totalIssued: total?.totalIssued ?? 0,
          totalAdjusted: total?.totalAdjusted ?? 0,
        }
      })
      .sort((a, b) => a.name.localeCompare(b.name, "vi"))
  }, [balances, inventoryItems, selectedDate, transactions])

  const stats = useMemo(() => {
    const totalItems = rows.length
    const inStockItems = rows.filter((item) => item.totalQuantity > 0).length
    const outOfStockItems = rows.filter((item) => item.totalQuantity <= 0).length
    const totalReceived = rows.reduce((sum, item) => sum + item.totalReceived, 0)
    const totalIssued = rows.reduce((sum, item) => sum + item.totalIssued, 0)

    return {
      totalItems,
      inStockItems,
      outOfStockItems,
      totalReceived,
      totalIssued,
    }
  }, [rows])

  const statsBoxes: StatsBoxProps[] = [
    {
      title: "Tổng nguyên liệu",
      description: "Danh sách quản lý",
      icon: Package2,
      stats: formatNumber({ value: stats.totalItems }),
    },
    {
      title: "Còn tồn kho",
      description: "Nguyên liệu còn hàng",
      icon: CheckCircle,
      color: "professional-green",
      stats: formatNumber({ value: stats.inStockItems }),
    },
    {
      title: "Hết tồn kho",
      description: "Nguyên liệu cần bổ sung",
      icon: XCircle,
      color: "professional-red",
      stats: formatNumber({ value: stats.outOfStockItems }),
    },
    {
      title: "Tổng nhập",
      description: "Trong ngày đã chọn",
      icon: ArrowDownToLine,
      color: "professional-blue",
      stats: formatNumber({ value: stats.totalReceived }),
    },
    {
      title: "Tổng xuất",
      description: "Trong ngày đã chọn",
      icon: ArrowUpFromLine,
      color: "professional-orange",
      stats: formatNumber({ value: stats.totalIssued }),
    },
  ]

  const columns: ColumnDef<InventoryBalanceOverviewRow>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          className="w-4.5 h-4.5 ml-2"
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          className="w-4.5 h-4.5 ml-2"
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
      size: 50,
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <DataTableSortButton column={column} title="Nguyên liệu" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              <div className="h-9 w-9 rounded-md bg-accent flex items-center justify-center">
                <Package className="h-4 w-4 text-primary" />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate">{row.original.name}</div>
              <div className="truncate text-xs text-muted-foreground">
                {row.original.description || "Không có mô tả"}
              </div>
            </div>
          </div>
        );
      },
      size: 300,
    },
    {
      accessorKey: "unit",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Đơn vị" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex justify-center items-center">
            <Badge variant="outline">{row.original.unit}</Badge>
          </div>
        );
      },
      size: 120,
    },
    {
      accessorKey: "previousQuantity",
      header: ({ column }) => (
        <div className="text-center">
          <DataTableColumnHeader column={column} title="Tồn hôm qua" />
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center font-medium text-muted-foreground">
          {formatNumber({ value: row.original.previousQuantity })}
        </div>
      ),
      size: 200,
    },
    {
      accessorKey: "totalQuantity",
      header: ({ column }) => (
        <div className="text-center">
          <DataTableColumnHeader column={column} title="Tồn ngày chọn" />
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center font-medium">
          {formatNumber({ value: row.original.totalQuantity })}
        </div>
      ),
      size: 200,
    },
    {
      accessorKey: "totalReceived",
      header: ({ column }) => (
        <div className="text-center">
          <DataTableColumnHeader column={column} title="Tổng nhập" />
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center text-green-600">
          + {formatNumber({ value: row.original.totalReceived })}
        </div>
      ),
      size: 200,
    },
    {
      accessorKey: "totalIssued",
      header: ({ column }) => (
        <div className="text-center">
          <DataTableColumnHeader column={column} title="Tổng xuất" />
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center text-red-600">
          - {formatNumber({ value: row.original.totalIssued })}
        </div>
      ),
      size: 200,
    },
    {
      accessorKey: "totalAdjusted",
      header: ({ column }) => (
        <div className="text-center">
          <DataTableColumnHeader column={column} title="Tổng điều chỉnh" />
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center">
          {row.original.totalAdjusted > 0 ? "+" : ""}
          {formatNumber({ value: row.original.totalAdjusted })}
        </div>
      ),
      size: 200,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              id="inventory-date"
              variant="outline"
              className={cn(
                "w-[248px] justify-start text-left font-normal",
                !selectedDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? formatDate({ date: selectedDate }) : <span>Chọn ngày</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                if (!date) return
                setSelectedDate(date)
              }}
              disabled={(date) => {
                if (date > currentDate) return true;
                return false;
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        {statsBoxes.map((stat, index) => (
          <StatsBox key={index} {...stat} />
        ))}
      </div>

      <DataTable
        columns={columns}
        data={rows}
        search={{
          column: "name",
          placeholder: "Tìm kiếm nguyên liệu..."
        }}
        max="name"
        filter={[
          {
            column: "unit",
            title: "Đơn vị",
            options: Array.from(
              new Set(rows.map((item) => item.unit).filter(Boolean))
            )
              .sort((a, b) => a.localeCompare(b, "vi"))
              .map((unit) => ({
                label: getInventoryUnitLabel(unit as any),
                value: unit,
              })),
          },
        ]}
        onReload={() => {
          void refetchItems()
          void refetchBalances()
          void refetchTransactions()
        }}
      />
    </div>
  )
}
