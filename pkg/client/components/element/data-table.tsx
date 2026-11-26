"use client"

import React, { useState, ComponentType } from "react"
import Image from "next/image"
import {
  Table as TanStackTable,
  Column,
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  getFacetedRowModel,
  getFacetedUniqueValues,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Card,
  CardHeader,
  CardFooter
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"

import {
  type LucideIcon,
  MoreHorizontal,
  ArrowUpDown,
  ArrowDown,
  ArrowUp,
  ChevronsUpDown,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Settings2,
  Check,
  RotateCw,
  PlusCircle,
  ArrowRight,
  CheckCircle,
  CircleOff,
  HelpCircle,
  Ellipsis,
  Download,
  Timer,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/lib/utils/formatters"
import {
  DataTableProps,
  DataTableColumnHeaderProps,
  DataTableSortButtonProps,
  DataTablePaginationProps,
  DataTableFacetedFilterProps
} from "@/lib/interfaces"

export const statuses = [
  {
    value: "pending",
    label: "Pending",
    icon: HelpCircle,
  },
  {
    value: "processing",
    label: "Processing",
    icon: Timer,
  },
  {
    value: "success",
    label: "Success",
    icon: CheckCircle,
  },
  {
    value: "failed",
    label: "Failed",
    icon: CircleOff,
  },
]

export const priorities = [
  {
    label: "Low",
    value: "low",
    icon: ArrowDown,
  },
  {
    label: "Medium",
    value: "medium",
    icon: ArrowRight,
  },
  {
    label: "High",
    value: "high",
    icon: ArrowUp,
  },
]

export type Payment = {
  id: string
  amount: number
  user: string
  status: "pending" | "processing" | "success" | "failed"
  email: string
  avatar?: string
  firstname?: string
  lastname?: string
  username?: string
  phone_number?: string
}

export function DataTableSortButton<TData, TValue>({
  column,
  title,
  className,
}: DataTableSortButtonProps<TData, TValue>) {
  if (!column.getCanSort()) {
    return <div className={cn(className)}>{title}</div>
  }

  const handleSort = () => {
    const currentSort = column.getIsSorted()

    if (currentSort === false) {
      // First click: no sort → ascending
      column.toggleSorting(false)
    } else if (currentSort === "asc") {
      // Second click: ascending → descending
      column.toggleSorting(true)
    } else {
      // Third click: descending → clear sorting
      column.clearSorting()
    }
  }

  return (
    <Button
      variant="ghost"
      onClick={handleSort}
    >
      <span>{title}</span>
      {column.getIsSorted() === "desc" ? (
        <ArrowDown className="ml-2 h-4 w-4" />
      ) : column.getIsSorted() === "asc" ? (
        <ArrowUp className="ml-2 h-4 w-4" />
      ) : (
        <ArrowUpDown className="ml-2 h-4 w-4" />
      )}
    </Button>
  )
}

export function DataTableColumnHeader<TData, TValue>({
  column,
  title,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) {
  if (!column.getCanSort()) {
    return <div className={cn(className)}>{title}</div>
  }
  return (
    // <div className={cn("flex items-center gap-2", className)}>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          // size="sm"
          className="data-[state=open]:bg-accent" // -ml-3
        >
          <span>{title}</span>
          {column.getIsSorted() === "desc" ? (
            <ArrowDown />
          ) : column.getIsSorted() === "asc" ? (
            <ArrowUp />
          ) : (
            <ChevronsUpDown />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem onClick={() => column.clearSorting()}>
          <ChevronsUpDown />
          Default
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
          <ArrowUp />
          Ascending
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
          <ArrowDown />
          Descending
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
          <EyeOff />
          Hide
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    // </div>
  )
}

export function DataTablePaginationOld<TData>({
  table,
}: DataTablePaginationProps<TData>) {
  const selectedRows = table.getFilteredSelectedRowModel().rows.length
  const totalRows = table.getFilteredRowModel().rows.length

  return (
    <div className="flex items-center justify-between"> {/** px-2 */}
      <div className="text-muted-foreground flex-1 text-sm">
        <span className="font-bold text-primary">{selectedRows}</span> of{" "}
        <span className="font-bold text-primary">{totalRows}</span> rows selected.
      </div>
      <div className="flex items-center gap-6 lg:gap-8">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium">Rows per page</p>
          <Select
            value={`${table.getState().pagination.pageSize}`}
            onValueChange={(value) => {
              table.setPageSize(Number(value))
            }}
          >
            <SelectTrigger className="h-8 w-[70px]">
              <SelectValue placeholder={table.getState().pagination.pageSize} />
            </SelectTrigger>
            <SelectContent side="top">
              {[7, 10, 25, 50, 100].map((pageSize) => (
                <SelectItem key={pageSize} value={`${pageSize}`}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex w-[100px] items-center justify-center text-sm font-medium">
          Page {table.getState().pagination.pageIndex + 1} of{" "}
          {table.getPageCount()}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="hidden size-8 lg:flex"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <span className="sr-only">Go to first page</span>
            <ChevronsLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-8"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <span className="sr-only">Go to previous page</span>
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-8"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <span className="sr-only">Go to next page</span>
            <ChevronRight />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="hidden size-8 lg:flex"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
          >
            <span className="sr-only">Go to last page</span>
            <ChevronsRight />
          </Button>
        </div>
      </div>
    </div>
  )
}

export function DataTablePagination<TData>({
  table,
}: DataTablePaginationProps<TData>) {
  const currentPage = table.getState().pagination.pageIndex + 1
  const totalPages = table.getPageCount()
  const pageSize = table.getState().pagination.pageSize
  const totalRows = table.getFilteredRowModel().rows.length
  const selectedRows = table.getFilteredSelectedRowModel().rows.length
  const firstVisibleRow = totalRows === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const lastVisibleRow = Math.min(currentPage * pageSize, totalRows)

  // Build the list of visible page numbers.
  const getPageNumbers = () => {
    const pages: (number | string)[] = []

    if (totalPages <= 7) {
      // Show every page when the total is small.
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      // Collapse larger ranges with ellipses.
      if (currentPage <= 4) {
        // Display: 1 2 3 4 5 ... 10
        for (let i = 1; i <= 5; i++) {
          pages.push(i)
        }
        pages.push('...')
        pages.push(totalPages)
      } else if (currentPage >= totalPages - 3) {
        // Display: 1 ... 6 7 8 9 10
        pages.push(1)
        pages.push('...')
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i)
        }
      } else {
        // Display: 1 ... 4 5 6 ... 10
        pages.push(1)
        pages.push('...')
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i)
        }
        pages.push('...')
        pages.push(totalPages)
      }
    }

    return pages
  }

  const pageNumbers = getPageNumbers()

  return (
    <div className="flex items-center justify-between">
      <div className="flex gap-2 text-sm text-muted-foreground">{/** flex-1 */}
        <div>
          Showing <span className="font-bold text-primary">{firstVisibleRow}</span> to{" "}
          <span className="font-bold text-primary">{lastVisibleRow}</span> of{" "}
          <span className="font-bold text-primary">{totalRows}</span> items.
        </div>
        <div>
          <span className="font-bold text-primary">{selectedRows}</span> of{" "}
          <span className="font-bold text-primary">{totalRows}</span> rows selected.
        </div>
      </div>
      <div className="flex items-center gap-6 lg:gap-8">
        {/* Pagination Numbers */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="cursor-pointer" // h-9 w-9
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {pageNumbers.map((page, index) => (
            <React.Fragment key={index}>
              {page === '...' ? (
                <Button
                  variant="outline"
                  size="icon"
                  className="cursor-pointer" // h-9 w-9
                // onClick={() => {}}
                // disabled
                >
                  {/* <span className="px-2 text-sm text-muted-foreground">...</span> */}
                  <Ellipsis className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  variant={currentPage === page ? "default" : "outline"}
                  size="icon"
                  className="cursor-pointer" // h-9 w-9
                  onClick={() => table.setPageIndex((page as number) - 1)}
                >
                  <span className="">{page}</span>
                </Button>
              )}
            </React.Fragment>
          ))}

          <Button
            variant="outline"
            size="icon"
            className="cursor-pointer" // h-9 w-9
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

export function DataTableViewOptions<TData>({
  table,
}: {
  table: TanStackTable<TData>
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="mr-2 hidden lg:flex"
          aria-label="Toggle columns"
          title="Toggle columns"
        >
          <Settings2 />
          <span className="sr-only">Toggle columns</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[150px]">
        <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {table
          .getAllColumns()
          .filter(
            (column) =>
              typeof column.accessorFn !== "undefined" && column.getCanHide()
          )
          .map((column) => {
            return (
              <DropdownMenuCheckboxItem
                key={column.id}
                className="capitalize"
                checked={column.getIsVisible()}
                onCheckedChange={(value) => column.toggleVisibility(!!value)}
              >
                {column.id}
              </DropdownMenuCheckboxItem>
            )
          })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function DataTableFacetedFilter<TData, TValue>({
  column,
  title,
  options,
}: DataTableFacetedFilterProps<TData, TValue>) {
  const facets = column?.getFacetedUniqueValues()
  const selectedValues = new Set(column?.getFilterValue() as (string | number | boolean)[])

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="default"
          className="h-9 w-auto gap-1 rounded-md border-dashed p-1 whitespace-nowrap"
        >
          <PlusCircle className="h-4 w-4" />
          {title}
          {selectedValues?.size > 0 && (
            <>
              <Separator orientation="vertical" className="mx-2 h-4" />
              <Badge
                variant="default"
                className="rounded-md px-1 font-normal lg:hidden"
              >
                {selectedValues.size}
              </Badge>
              <div className="hidden gap-1 lg:flex">
                {selectedValues.size > 2 ? (
                  <Badge
                    variant="default"
                    className="rounded-md px-1 font-normal"
                  >
                    {selectedValues.size} selected
                  </Badge>
                ) : (
                  options
                    .filter((option) => selectedValues.has(option.value))
                    .map((option) => (
                      <Badge
                        variant="default"
                        key={String(option.value)}
                        className="rounded-md px-1 font-normal"
                      >
                        {option.label}
                      </Badge>
                    ))
                )}
              </div>
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto min-w-52 p-0" align="start">
        <Command>
          <CommandInput placeholder={title} />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = selectedValues.has(option.value)
                return (
                  <CommandItem
                    key={String(option.value)}
                    className="h-9 w-auto gap-1 rounded-md p-1 whitespace-nowrap"
                    onSelect={() => {
                      if (isSelected) {
                        selectedValues.delete(option.value)
                      } else {
                        selectedValues.add(option.value)
                      }
                      const filterValues = Array.from(selectedValues)
                      column?.setFilterValue(
                        filterValues.length ? filterValues : undefined
                      )
                    }}
                  >
                    <div
                      className={cn(
                        "flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "opacity-50 [&_svg]:invisible"
                      )}
                    >
                      <Check className={cn("h-4 w-4")} />
                    </div>
                    {option.icon && (
                      <option.icon className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span>{option.label}</span>
                    {facets?.get(option.value) && (
                      <span className="ml-auto flex h-4 w-4 items-center justify-center font-mono text-xs">
                        {facets.get(option.value)}
                      </span>
                    )}
                  </CommandItem>
                )
              })}
            </CommandGroup>
            {selectedValues.size > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
                    onSelect={() => column?.setFilterValue(undefined)}
                    className="h-9 w-auto justify-center gap-1 rounded-md p-1 text-center whitespace-nowrap"
                  >
                    Clear filters
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export const columns: ColumnDef<Payment>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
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
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    // enableResizing: false,
    size: 50, // Checkbox column width
  },
  {
    accessorKey: "pro",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Profile" />
    ),
    cell: ({ row }) => {
      const user = row.original
      return (
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            {user.avatar ? (
              <Image
                className="h-9 w-9 rounded-md object-cover"
                src={user.avatar}
                alt="avatar"
                width={36}
                height={36}
              />
            ) : (
              <div className="h-9 w-9 rounded-md bg-accent flex items-center justify-center">
                <span className="text-sm font-medium text-primary">
                  {user.firstname?.[0] ?? "J"}{user.lastname?.[0] ?? "G"}
                </span>
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate lowercase">
              {user.email}
            </div>
            <div className="truncate text-xs text-muted-foreground">
              {user.username ?? "japtor"} | {user.phone_number || "No phone"}
            </div>
          </div>
        </div>
      )
    },
    size: 300, // Profile column width
  },
  {
    accessorKey: "user",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="User" />
    ),
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
    size: 200, // User column width
  },
  {
    accessorKey: "email",
    // header: "Email",
    header: ({ column }) => (
      <DataTableSortButton column={column} title="Email" />
    )
  },
  {
    accessorKey: "status",
    header: "Status",
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
    size: 120, // Status column width
  },
  {
    accessorKey: "amount",
    // header: "Amount",
    header: () => <div className="text-right">Amount</div>,
    cell: ({ row }) => {
      // const amount = parseFloat(row.getValue("amount"))
      // const formatted = new Intl.NumberFormat("vi-VN", {
      //   style: "currency",
      //   currency: "VND",
      // }).format(amount)
      const formatted = formatCurrency({
        value: row.getValue("amount"),
        currency: "VND"
      })

      return <div className="text-right font-medium">{formatted}</div>
    },
    size: 120, // Amount column width
  },
  {
    id: "actions",
    // accessorKey: "actions",
    // header: () => <div className="text-right">Actions</div>,
    enableResizing: false,
    size: 50, // Actions column width
    cell: ({ row }) => {
      const payment = row.original

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="p-0" // h-8 w-8
            >
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {/* <DropdownMenuLabel>Actions</DropdownMenuLabel> */}
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(payment.id)}
            >
              Copy payment ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>View customer</DropdownMenuItem>
            <DropdownMenuItem>View payment details</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Edit</DropdownMenuItem>
            <DropdownMenuItem>Duplicate</DropdownMenuItem>
            <DropdownMenuItem>Favorite</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Status</DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent>
                  <DropdownMenuItem>Pending</DropdownMenuItem>
                  <DropdownMenuItem>Confirmed</DropdownMenuItem>
                  <DropdownMenuItem>Preparing</DropdownMenuItem>
                  <DropdownMenuItem>Ready</DropdownMenuItem>
                  <DropdownMenuItem>Served</DropdownMenuItem>
                  <DropdownMenuItem>Completed</DropdownMenuItem>
                  <DropdownMenuItem>Cancelled</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]

export function DataTable<TData, TValue>({
  columns,
  data,
  search,
  filter,
  max,
  onReload,
  onDownload,
  onCreate,
  onUpdate,
  onChange
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  // const [columnOrder, setColumnOrder] = useState<string[]>(order)
  // const [columnOrder, setColumnOrder] = useState<string[]>([
  //   "select", "pro", "user", "email", "status", "amount", "actions"
  // ])

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    // onColumnOrderChange: setColumnOrder,
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    enableColumnResizing: true,
    columnResizeMode: 'onChange',
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      // columnOrder,
    },
  })

  const isFiltered = table.getState().columnFilters.length > 0

  return (
    <Card className="p-0">
      <CardHeader className="flex items-center justify-between pt-6">
        <div className="flex items-center gap-1">
          <Input
            placeholder={search.placeholder}
            value={(table.getColumn(search.column)?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn(search.column)?.setFilterValue(event.target.value)
            }
            className="max-w-sm"
          />
          {filter && filter.map((f, index) => (
            <DataTableFacetedFilter
              key={index}
              column={table?.getColumn(f.column)}
              title={f.title}
              options={f.options}
            />
          ))}
          {isFiltered && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => table.resetColumnFilters()}
              aria-label="Reset filters"
              title="Reset filters"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Reset filters</span>
            </Button>
          )}
          {/*<Button variant="secondary" className="">*/}
          {/* Clear filters */}
          {/*</Button>*/}
        </div>
        {/* <div className="flex items-center gap-2">
          <p className="text-sm font-medium">Rows per page</p>
        </div> */}
        <div className="flex items-center gap-2">
          <Select
            value={`${table.getState().pagination.pageSize}`}
            onValueChange={(value) => {
              table.setPageSize(Number(value))
            }}
          >
            <SelectTrigger className="w-20">
              <SelectValue placeholder={table.getState().pagination.pageSize} />
            </SelectTrigger>
            <SelectContent side="bottom">
              {[7, 10, 25, 50, 100].map((pageSize) => (
                <SelectItem key={pageSize} value={`${pageSize}`}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DataTableViewOptions table={table} />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onDownload}
            aria-label="Export"
            title="Export"
          >
            <Download className="h-4 w-4" />
            <span className="sr-only">Export</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onReload}
            aria-label="Reload"
            title="Reload"
          >
            <RotateCw className="h-4 w-4" />
            <span className="sr-only">Reload</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="icon"
            onClick={onCreate}
            aria-label="Create"
            title="Create"
          >
            <PlusCircle className="h-4 w-4" />
            <span className="sr-only">Create</span>
          </Button>
        </div>
      </CardHeader>
      <div className="border-y">
        <Table className="w-full table-fixed">
          <TableHeader className="h-12">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header, index) => {
                  const isColumn = header.column.id === max

                  return (
                    <TableHead
                      key={`${header.id}-${index}`}
                      style={{
                        width: isColumn ? 'auto' : `${header.getSize()}px`,
                        minWidth: isColumn ? '200px' : undefined
                      }}
                      className={cn('h-14', isColumn ? 'w-auto' : '')}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell, index) => {
                    const isColumn = cell.column.id === max

                    return (
                      <TableCell
                        key={`${cell.id}-${index}`}
                        style={{
                          width: isColumn ? 'auto' : `${cell.column.getSize()}px`,
                          minWidth: isColumn ? '200px' : undefined
                        }}
                        className={cn('h-16', isColumn ? 'w-auto' : '')}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No data available.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <CardFooter className="block pb-6">
        <DataTablePagination table={table} />
        {/* <DataTablePagination table={table} /> */}
      </CardFooter>
    </Card>
  )
}

// // Generic Types
// export interface DataTableConfig {
//   enableRowSelection?: boolean
//   enableSorting?: boolean
//   enableFiltering?: boolean
//   enableColumnResizing?: boolean
//   enablePagination?: boolean
//   enableSearch?: boolean
//   searchPlaceholder?: string
//   rowHeight?: "compact" | "normal" | "comfortable"
//   variant?: "default" | "card" | "minimal"
//   showHeader?: boolean
//   showFooter?: boolean
//   pageSize?: number
//   pageSizeOptions?: number[]
// }
//
// export interface DataTableAction<TData> {
//   label: string
//   icon?: React.ComponentType<{ className?: string }>
//   onClick: (row: TData) => void
//   variant?: "default" | "destructive" | "secondary"
//   show?: (row: TData) => boolean
// }
//
// export interface DataTableFilterOption {
//   label: string
//   value: string
//   icon?: React.ComponentType<{ className?: string }>
// }
//
// export interface DataTableProps<TData, TValue> {
//   columns: ColumnDef<TData, TValue>[]
//   data: TData[]
//   config?: DataTableConfig
//   className?: string
//   onRowClick?: (row: TData) => void
//   actions?: DataTableAction<TData>[]
//   filters?: {
//     column: string
//     title: string
//     options: DataTableFilterOption[]
//   }[]
//   searchColumns?: string[]
//   loading?: boolean
//   error?: string
//   emptyMessage?: string
// }
//
// // Helper Components
// export function DataTableSortButton<TData, TValue>({
//   column,
//   title,
//   className,
// }: {
//   column: Column<TData, TValue>
//   title: string
//   className?: string
// }) {
//   if (!column.getCanSort()) {
//     return <div className={cn(className)}>{title}</div>
//   }
//
//   const handleSort = () => {
//     const currentSort = column.getIsSorted()
//
//     if (currentSort === false) {
//       column.toggleSorting(false)
//     } else if (currentSort === "asc") {
//       column.toggleSorting(true)
//     } else {
//       column.clearSorting()
//     }
//   }
//
//   return (
//     <Button
//       variant="ghost"
//       onClick={handleSort}
//       className={cn("h-auto p-0 font-medium", className)}
//     >
//       <span>{title}</span>
//       {column.getIsSorted() === "desc" ? (
//         <ArrowDown className="ml-2 h-4 w-4" />
//       ) : column.getIsSorted() === "asc" ? (
//         <ArrowUp className="ml-2 h-4 w-4" />
//       ) : (
//         <ArrowUpDown className="ml-2 h-4 w-4" />
//       )}
//     </Button>
//   )
// }
//
// export function DataTableColumnHeader<TData, TValue>({
//   column,
//   title,
//   className,
// }: {
//   column: Column<TData, TValue>
//   title: string
//   className?: string
// }) {
//   if (!column.getCanSort()) {
//     return <div className={cn(className)}>{title}</div>
//   }
//
//   return (
//     <DropdownMenu>
//       <DropdownMenuTrigger asChild>
//         <Button
//           variant="ghost"
//           className={cn("h-auto p-0 font-medium data-[state=open]:bg-accent", className)}
//         >
//           <span>{title}</span>
//           {column.getIsSorted() === "desc" ? (
//             <ArrowDown className="ml-2 h-4 w-4" />
//           ) : column.getIsSorted() === "asc" ? (
//             <ArrowUp className="ml-2 h-4 w-4" />
//           ) : (
//             <ChevronsUpDown className="ml-2 h-4 w-4" />
//           )}
//         </Button>
//       </DropdownMenuTrigger>
//       <DropdownMenuContent align="start">
//         <DropdownMenuItem onClick={() => column.clearSorting()}>
//           <ChevronsUpDown className="mr-2 h-4 w-4" />
//           No sorting
//         </DropdownMenuItem>
//         <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
//           <ArrowUp className="mr-2 h-4 w-4" />
//           Ascending
//         </DropdownMenuItem>
//         <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
//           <ArrowDown className="mr-2 h-4 w-4" />
//           Descending
//         </DropdownMenuItem>
//         {column.getCanHide() && (
//           <>
//             <DropdownMenuSeparator />
//             <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
//               <EyeOff className="mr-2 h-4 w-4" />
//               Hide column
//             </DropdownMenuItem>
//           </>
//         )}
//       </DropdownMenuContent>
//     </DropdownMenu>
//   )
// }
//
// export function DataTableFacetedFilter<TData, TValue>({
//   column,
//   title,
//   options,
// }: {
//   column?: Column<TData, TValue>
//   title?: string
//   options: DataTableFilterOption[]
// }) {
//   const facets = column?.getFacetedUniqueValues()
//   const selectedValues = new Set(column?.getFilterValue() as string[])
//
//   return (
//     <Popover>
//       <PopoverTrigger asChild>
//         <Button variant="outline" size="sm" className="h-8 border-dashed">
//           <PlusCircle className="mr-2 h-4 w-4" />
//           {title}
//           {selectedValues?.size > 0 && (
//             <>
//               <Separator orientation="vertical" className="mx-2 h-4" />
//               <Badge
//                 variant="secondary"
//                 className="rounded-sm px-1 font-normal lg:hidden"
//               >
//                 {selectedValues.size}
//               </Badge>
//               <div className="hidden gap-1 lg:flex">
//                 {selectedValues.size > 2 ? (
//                   <Badge
//                     variant="secondary"
//                     className="rounded-sm px-1 font-normal"
//                   >
//                     {selectedValues.size} selected
//                   </Badge>
//                 ) : (
//                   options
//                     .filter((option) => selectedValues.has(option.value))
//                     .map((option) => (
//                       <Badge
//                         variant="secondary"
//                         key={option.value}
//                         className="rounded-sm px-1 font-normal"
//                       >
//                         {option.label}
//                       </Badge>
//                     ))
//                 )}
//               </div>
//             </>
//           )}
//         </Button>
//       </PopoverTrigger>
//       <PopoverContent className="w-[200px] p-0" align="start">
//         <Command>
//           <CommandInput placeholder={title} />
//           <CommandList>
//             <CommandEmpty>No results found.</CommandEmpty>
//             <CommandGroup>
//               {options.map((option) => {
//                 const isSelected = selectedValues.has(option.value)
//                 return (
//                   <CommandItem
//                     key={option.value}
//                     onSelect={() => {
//                       if (isSelected) {
//                         selectedValues.delete(option.value)
//                       } else {
//                         selectedValues.add(option.value)
//                       }
//                       const filterValues = Array.from(selectedValues)
//                       column?.setFilterValue(
//                         filterValues.length ? filterValues : undefined
//                       )
//                     }}
//                   >
//                     <div
//                       className={cn(
//                         "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
//                         isSelected
//                           ? "bg-primary text-primary-foreground"
//                           : "opacity-50 [&_svg]:invisible"
//                       )}
//                     >
//                       <Check className={cn("h-4 w-4")} />
//                     </div>
//                     {option.icon && (
//                       <option.icon className="mr-2 h-4 w-4 text-muted-foreground" />
//                     )}
//                     <span>{option.label}</span>
//                     {facets?.get(option.value) && (
//                       <span className="ml-auto flex h-4 w-4 items-center justify-center font-mono text-xs">
//                         {facets.get(option.value)}
//                       </span>
//                     )}
//                   </CommandItem>
//                 )
//               })}
//             </CommandGroup>
//             {selectedValues.size > 0 && (
//               <>
//                 <CommandSeparator />
//                 <CommandGroup>
//                   <CommandItem
//                     onSelect={() => column?.setFilterValue(undefined)}
//                     className="justify-center text-center"
//                   >
//                     Clear filters
//                   </CommandItem>
//                 </CommandGroup>
//               </>
//             )}
//           </CommandList>
//         </Command>
//       </PopoverContent>
//     </Popover>
//   )
// }
//
// export function DataTableViewOptions<TData>({
//   table,
// }: {
//   table: TanStackTable<TData>
// }) {
//   return (
//     <DropdownMenu>
//       <DropdownMenuTrigger asChild>
//         <Button
//           variant="outline"
//           size="sm"
//           className="ml-auto hidden h-8 lg:flex"
//         >
//           <Settings2 className="mr-2 h-4 w-4" />
//           View
//         </Button>
//       </DropdownMenuTrigger>
//       <DropdownMenuContent align="end" className="w-[150px]">
//         <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
//         <DropdownMenuSeparator />
//         {table
//           .getAllColumns()
//           .filter(
//             (column) =>
//               typeof column.accessorFn !== "undefined" && column.getCanHide()
//           )
//           .map((column) => {
//             return (
//               <DropdownMenuCheckboxItem
//                 key={column.id}
//                 className="capitalize"
//                 checked={column.getIsVisible()}
//                 onCheckedChange={(value) => column.toggleVisibility(!!value)}
//               >
//                 {column.id}
//               </DropdownMenuCheckboxItem>
//             )
//           })}
//       </DropdownMenuContent>
//     </DropdownMenu>
//   )
// }
//
// function DataTablePagination<TData>({ table, config }: {
//   table: TanStackTable<TData>
//   config?: DataTableConfig
// }) {
//   const currentPage = table.getState().pagination.pageIndex + 1
//   const totalPages = table.getPageCount()
//
//   const getPageNumbers = () => {
//     const pages: (number | string)[] = []
//
//     if (totalPages <= 7) {
//       for (let i = 1; i <= totalPages; i++) {
//         pages.push(i)
//       }
//     } else {
//       if (currentPage <= 4) {
//         for (let i = 1; i <= 5; i++) {
//           pages.push(i)
//         }
//         pages.push('...')
//         pages.push(totalPages)
//       } else if (currentPage >= totalPages - 3) {
//         pages.push(1)
//         pages.push('...')
//         for (let i = totalPages - 4; i <= totalPages; i++) {
//           pages.push(i)
//         }
//       } else {
//         pages.push(1)
//         pages.push('...')
//         for (let i = currentPage - 1; i <= currentPage + 1; i++) {
//           pages.push(i)
//         }
//         pages.push('...')
//         pages.push(totalPages)
//       }
//     }
//
//     return pages
//   }
//
//   const pageNumbers = getPageNumbers()
//
//   return (
//     <div className="flex items-center justify-between">
//       <div className="flex text-sm text-muted-foreground">
//         <div>
//           Showing {currentPage === 1 ? 1 : (currentPage - 1) * table.getState().pagination.pageSize + 1} to{" "}
//           {Math.min(currentPage * table.getState().pagination.pageSize, table.getFilteredRowModel().rows.length)} of{" "}
//           {table.getFilteredRowModel().rows.length} entries
//         </div>
//         {config?.enableRowSelection && (
//           <div className="ml-4">
//             {table.getFilteredSelectedRowModel().rows.length} of{" "}
//             {table.getFilteredRowModel().rows.length} row(s) selected.
//           </div>
//         )}
//       </div>
//
//       <div className="flex items-center gap-6 lg:gap-8">
//         <div className="flex items-center gap-2">
//           <p className="text-sm font-medium">Rows per page</p>
//           <Select
//             value={`${table.getState().pagination.pageSize}`}
//             onValueChange={(value) => {
//               table.setPageSize(Number(value))
//             }}
//           >
//             <SelectTrigger className="h-8 w-[70px]">
//               <SelectValue placeholder={table.getState().pagination.pageSize} />
//             </SelectTrigger>
//             <SelectContent side="top">
//               {(config?.pageSizeOptions || [10, 20, 30, 40, 50]).map((pageSize) => (
//                 <SelectItem key={pageSize} value={`${pageSize}`}>
//                   {pageSize}
//                 </SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//         </div>
//
//         <div className="flex items-center gap-2">
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={() => table.previousPage()}
//             disabled={!table.getCanPreviousPage()}
//           >
//             <ChevronLeft className="h-4 w-4" />
//           </Button>
//
//           {pageNumbers.map((page, index) => (
//             <React.Fragment key={index}>
//               {page === '...' ? (
//                 <Button variant="outline" size="sm" disabled>
//                   <Ellipsis className="h-4 w-4" />
//                 </Button>
//               ) : (
//                 <Button
//                   variant={currentPage === page ? "default" : "outline"}
//                   size="sm"
//                   onClick={() => table.setPageIndex((page as number) - 1)}
//                 >
//                   {page}
//                 </Button>
//               )}
//             </React.Fragment>
//           ))}
//
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={() => table.nextPage()}
//             disabled={!table.getCanNextPage()}
//           >
//             <ChevronRight className="h-4 w-4" />
//           </Button>
//         </div>
//       </div>
//     </div>
//   )
// }
//
// // Main DataTable Component
// export function DataTable<TData, TValue>({
//   columns,
//   data,
//   config = {},
//   className,
//   onRowClick,
//   actions,
//   filters,
//   searchColumns,
//   loading = false,
//   error,
//   emptyMessage = "No data available.",
// }: DataTableProps<TData, TValue>) {
//   const [sorting, setSorting] = useState<SortingState>([])
//   const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
//   const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
//   const [rowSelection, setRowSelection] = useState({})
//   const [globalFilter, setGlobalFilter] = useState("")
//
//   // Default config
//   const defaultConfig: DataTableConfig = {
//     enableRowSelection: false,
//     enableSorting: true,
//     enableFiltering: true,
//     enableColumnResizing: false,
//     enablePagination: true,
//     enableSearch: true,
//     searchPlaceholder: "Search...",
//     rowHeight: "normal",
//     variant: "default",
//     showHeader: true,
//     showFooter: true,
//     pageSize: 10,
//     pageSizeOptions: [10, 20, 30, 40, 50],
//     ...config,
//   }
//
//   // Prepare columns with selection if enabled
//   const processedColumns = React.useMemo(() => {
//     const cols = [...columns]
//
//     // Add selection column if enabled
//     if (defaultConfig.enableRowSelection) {
//       cols.unshift({
//         id: "select",
//         header: ({ table }) => (
//           <Checkbox
//             checked={table.getIsAllPageRowsSelected()}
//             onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
//             aria-label="Select all"
//           />
//         ),
//         cell: ({ row }) => (
//           <Checkbox
//             checked={row.getIsSelected()}
//             onCheckedChange={(value) => row.toggleSelected(!!value)}
//             aria-label="Select row"
//           />
//         ),
//         enableSorting: false,
//         enableHiding: false,
//         size: 40,
//       })
//     }
//
//     // Add actions column if provided
//     if (actions && actions.length > 0) {
//       cols.push({
//         id: "actions",
//         cell: ({ row }) => (
//           <DropdownMenu>
//             <DropdownMenuTrigger asChild>
//               <Button variant="ghost" size="sm">
//                 <MoreHorizontal className="h-4 w-4" />
//               </Button>
//             </DropdownMenuTrigger>
//             <DropdownMenuContent align="end">
//               {actions.map((action, index) => {
//                 const shouldShow = action.show ? action.show(row.original) : true
//                 if (!shouldShow) return null
//
//                 return (
//                   <DropdownMenuItem
//                     key={index}
//                     onClick={() => action.onClick(row.original)}
//                     className={action.variant === "destructive" ? "text-destructive" : ""}
//                   >
//                     {action.icon && <action.icon className="mr-2 h-4 w-4" />}
//                     {action.label}
//                   </DropdownMenuItem>
//                 )
//               })}
//             </DropdownMenuContent>
//           </DropdownMenu>
//         ),
//         enableSorting: false,
//         enableHiding: false,
//         size: 40,
//       })
//     }
//
//     return cols
//   }, [columns, defaultConfig.enableRowSelection, actions])
//
//   const table = useReactTable({
//     data,
//     columns: processedColumns,
//     getCoreRowModel: getCoreRowModel(),
//     getPaginationRowModel: defaultConfig.enablePagination ? getPaginationRowModel() : undefined,
//     onSortingChange: defaultConfig.enableSorting ? setSorting : undefined,
//     getSortedRowModel: defaultConfig.enableSorting ? getSortedRowModel() : undefined,
//     onColumnFiltersChange: defaultConfig.enableFiltering ? setColumnFilters : undefined,
//     getFilteredRowModel: defaultConfig.enableFiltering ? getFilteredRowModel() : undefined,
//     onColumnVisibilityChange: setColumnVisibility,
//     onRowSelectionChange: defaultConfig.enableRowSelection ? setRowSelection : undefined,
//     getFacetedRowModel: getFacetedRowModel(),
//     getFacetedUniqueValues: getFacetedUniqueValues(),
//     onGlobalFilterChange: setGlobalFilter,
//     globalFilterFn: "includesString",
//     enableColumnResizing: defaultConfig.enableColumnResizing,
//     columnResizeMode: 'onChange',
//     initialState: {
//       pagination: {
//         pageSize: defaultConfig.pageSize || 10,
//       },
//     },
//     state: {
//       sorting: defaultConfig.enableSorting ? sorting : [],
//       columnFilters: defaultConfig.enableFiltering ? columnFilters : [],
//       columnVisibility,
//       rowSelection: defaultConfig.enableRowSelection ? rowSelection : {},
//       globalFilter,
//     },
//   })
//
//   const isFiltered = table.getState().columnFilters.length > 0 || globalFilter !== ""
//
//   // Row height classes
//   const rowHeightClass = {
//     compact: "h-10",
//     normal: "h-12",
//     comfortable: "h-16",
//   }[defaultConfig.rowHeight || "normal"]
//
//   // Render content based on variant
//   const renderTable = () => (
//     <div className="rounded-md border">
//       <Table className={cn(
//         "w-full",
//         defaultConfig.enableColumnResizing && "table-fixed"
//       )}>
//         {defaultConfig.showHeader && (
//           <TableHeader>
//             {table.getHeaderGroups().map((headerGroup) => (
//               <TableRow key={headerGroup.id}>
//                 {headerGroup.headers.map((header) => (
//                   <TableHead
//                     key={header.id}
//                     style={{
//                       width: defaultConfig.enableColumnResizing ? header.getSize() : undefined,
//                     }}
//                     className={cn(rowHeightClass)}
//                   >
//                     {header.isPlaceholder
//                       ? null
//                       : flexRender(header.column.columnDef.header, header.getContext())}
//                   </TableHead>
//                 ))}
//               </TableRow>
//             ))}
//           </TableHeader>
//         )}
//         <TableBody>
//           {loading ? (
//             <TableRow>
//               <TableCell colSpan={processedColumns.length} className="h-24 text-center">
//                 <div className="flex items-center justify-center">
//                   <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
//                   <span className="ml-2">Loading...</span>
//                 </div>
//               </TableCell>
//             </TableRow>
//           ) : error ? (
//             <TableRow>
//               <TableCell colSpan={processedColumns.length} className="h-24 text-center text-destructive">
//                 {error}
//               </TableCell>
//             </TableRow>
//           ) : table.getRowModel().rows?.length ? (
//             table.getRowModel().rows.map((row) => (
//               <TableRow
//                 key={row.id}
//                 data-state={row.getIsSelected() && "selected"}
//                 className={cn(
//                   onRowClick && "cursor-pointer hover:bg-muted/50",
//                   rowHeightClass
//                 )}
//                 onClick={() => onRowClick?.(row.original)}
//               >
//                 {row.getVisibleCells().map((cell) => (
//                   <TableCell
//                     key={cell.id}
//                     style={{
//                       width: defaultConfig.enableColumnResizing ? cell.column.getSize() : undefined,
//                     }}
//                   >
//                     {flexRender(cell.column.columnDef.cell, cell.getContext())}
//                   </TableCell>
//                 ))}
//               </TableRow>
//             ))
//           ) : (
//             <TableRow>
//               <TableCell colSpan={processedColumns.length} className="h-24 text-center">
//                 {emptyMessage}
//               </TableCell>
//             </TableRow>
//           )}
//         </TableBody>
//       </Table>
//     </div>
//   )
//
//   const renderHeader = () => {
//     if (!defaultConfig.showHeader) return null
//
//     return (
//       <div className="flex items-center justify-between">
//         <div className="flex items-center gap-2">
//           {defaultConfig.enableSearch && (
//             <div className="relative">
//               <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
//               <Input
//                 placeholder={defaultConfig.searchPlaceholder}
//                 value={globalFilter ?? ""}
//                 onChange={(event) => setGlobalFilter(String(event.target.value))}
//                 className="pl-8 max-w-sm"
//               />
//             </div>
//           )}
//
//           {filters?.map((filter) => (
//             <DataTableFacetedFilter
//               key={filter.column}
//               column={table.getColumn(filter.column)}
//               title={filter.title}
//               options={filter.options}
//             />
//           ))}
//
//           {isFiltered && (
//             <Button
//               variant="ghost"
//               onClick={() => {
//                 table.resetColumnFilters()
//                 setGlobalFilter("")
//               }}
//               className="h-8 px-2 lg:px-3"
//             >
//               Reset
//               <X className="ml-2 h-4 w-4" />
//             </Button>
//           )}
//         </div>
//
//         <div className="flex items-center gap-2">
//           <DataTableViewOptions table={table} />
//         </div>
//       </div>
//     )
//   }
//
//   const renderFooter = () => {
//     if (!defaultConfig.showFooter || !defaultConfig.enablePagination) return null
//
//     return <DataTablePagination table={table} config={defaultConfig} />
//   }
//
//   // Render based on variant
//   switch (defaultConfig.variant) {
//     case "card":
//       return (
//         <Card className={className}>
//           {defaultConfig.showHeader && (
//             <CardHeader>
//               {renderHeader()}
//             </CardHeader>
//           )}
//           <CardContent className="p-0">
//             {renderTable()}
//           </CardContent>
//           {defaultConfig.showFooter && (
//             <CardFooter>
//               {renderFooter()}
//             </CardFooter>
//           )}
//         </Card>
//       )
//
//     case "minimal":
//       return (
//         <div className={cn("flex flex-col gap-4", className)}>
//           {renderHeader()}
//           {renderTable()}
//           {renderFooter()}
//         </div>
//       )
//
//     default:
//       return (
//         <div className={cn("flex flex-col gap-4", className)}>
//           {renderHeader()}
//           {renderTable()}
//           {renderFooter()}
//         </div>
//       )
//   }
// }
//
// // Export helper functions for column creation
// export const createColumn = {
//   text: <TData,>(accessorKey: string, header: string): ColumnDef<TData> => ({
//     accessorKey,
//     header,
//   }),
//
//   sortable: <TData,>(accessorKey: string, header: string): ColumnDef<TData> => ({
//     accessorKey,
//     header: ({ column }) => (
//       <DataTableSortButton column={column} title={header} />
//     ),
//   }),
//
//   dropdown: <TData,>(accessorKey: string, header: string): ColumnDef<TData> => ({
//     accessorKey,
//     header: ({ column }) => (
//       <DataTableColumnHeader column={column} title={header} />
//     ),
//   }),
//
//   badge: <TData,>(
//     accessorKey: string,
//     header: string,
//     badgeVariants: Record<string, "default" | "secondary" | "destructive" | "outline">
//   ): ColumnDef<TData> => ({
//     accessorKey,
//     header,
//     cell: ({ row }) => {
//       const value = row.getValue(accessorKey) as string
//       return (
//         <Badge variant={badgeVariants[value] || "default"}>
//           {value}
//         </Badge>
//       )
//     },
//   }),
//
//   avatar: <TData,>(
//     accessorKey: string,
//     header: string,
//     nameKey?: string,
//     emailKey?: string
//   ): ColumnDef<TData> => ({
//     accessorKey,
//     header,
//     cell: ({ row }) => {
//       const avatarUrl = row.getValue(accessorKey) as string
//       const name = nameKey ? row.getValue(nameKey) as string : ""
//       const email = emailKey ? row.getValue(emailKey) as string : ""
//
//       return (
//         <div className="flex items-center gap-3">
//           <div className="flex-shrink-0">
//             {avatarUrl ? (
//               <Image
//                 className="h-8 w-8 rounded-full object-cover"
//                 src={avatarUrl}
//                 alt="avatar"
//                 width={32}
//                 height={32}
//               />
//             ) : (
//               <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
//                 <span className="text-sm font-medium text-primary">
//                   {name ? name.charAt(0).toUpperCase() : "?"}
//                 </span>
//               </div>
//             )}
//           </div>
//           {(name || email) && (
//             <div className="min-w-0 flex-1">
//               {name && (
//                 <div className="truncate font-medium text-sm">{name}</div>
//               )}
//               {email && (
//                 <div className="truncate text-xs text-muted-foreground">{email}</div>
//               )}
//             </div>
//           )}
//         </div>
//       )
//     },
//   }),
//
//   currency: <TData,>(accessorKey: string, header: string, currency = "USD"): ColumnDef<TData> => ({
//     accessorKey,
//     header: () => <div className="text-right">{header}</div>,
//     cell: ({ row }) => {
//       const amount = parseFloat(row.getValue(accessorKey))
//       const formatted = new Intl.NumberFormat("en-US", {
//         style: "currency",
//         currency: currency,
//       }).format(amount)
//
//       return <div className="text-right font-medium">{formatted}</div>
//     },
//   }),
//
//   date: <TData,>(accessorKey: string, header: string): ColumnDef<TData> => ({
//     accessorKey,
//     header,
//     cell: ({ row }) => {
//       const date = row.getValue(accessorKey) as string | Date
//       const formatted = new Intl.DateTimeFormat("en-US", {
//         year: 'numeric',
//         month: 'short',
//         day: 'numeric',
//       }).format(typeof date === 'string' ? new Date(date) : date)
//
//       return <div className="text-sm">{formatted}</div>
//     },
//   }),
// }
