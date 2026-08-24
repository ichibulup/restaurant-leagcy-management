"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { ColumnDef } from "@tanstack/react-table"
import { addDays } from "date-fns"
import { DateRange } from "react-day-picker"
import { Download, Eye, MoreHorizontal, Package, TrendingUp, DollarSign, CalendarDays, CheckCircle, XCircle } from "lucide-react"
import { Badge } from "@/components/element/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable, DataTableSortButton } from "@/components/element/data-table"
import { DatePickerWithRange } from "@/components/date-range-picker"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { StatsBox } from "@/components/element/stats-box"
import { formatCurrency, formatDateTime } from "@/lib/utils/formatters"
import { getPurchaseOrderStatusColor, getPurchaseOrderStatusLabel } from "@/lib/utils/renderers"
import {
	PurchaseOrderDataColumn,
	PurchaseOrderStatus,
	SupplierStatus,
	InventoryUnit,
	UserRole,
} from "@/lib/interfaces"
import { useCancelPurchaseOrderMutation, useConfirmPurchaseOrderMutation, useGetPurchaseOrdersQuery } from "@/state/api"
import { useUser } from "@/hooks/use-user"
import { useSupply } from "@/hooks/use-organization"
import { toast } from "sonner"

const fallbackOrders: PurchaseOrderDataColumn[] = [
	{
		id: "7cb9f496-f472-4424-b5e8-85dae3ebbe65",
		supplierId: "d1be46ed-97bf-4b05-83e3-11e5f4238b43",
		restaurantId: "203a8224-6a7d-4dbf-bc00-1678e39236d2",
		orderNumber: "PO-1772385976478",
		status: PurchaseOrderStatus.confirmed,
		orderDate: new Date("2026-03-01T17:26:16.478Z"),
		expectedDate: new Date("2026-03-09T17:00:00.000Z"),
		receivedDate: null,
		totalAmount: "4570000",
		notes: "Warehouse request origin: d219d000-fdb9-4248-9116-e63eb19cbb20",
		createdById: "2ed8fc55-79d6-44a2-9e4c-52b451a813e3",
		createdAt: new Date("2026-03-01T17:26:16.478Z"),
		updatedAt: new Date("2026-03-01T17:26:16.478Z"),
		supplier: {
			id: "d1be46ed-97bf-4b05-83e3-11e5f4238b43",
			name: "Einmalow",
			phone: null,
			email: null,
			status: SupplierStatus.active,
		},
		restaurant: {
			id: "203a8224-6a7d-4dbf-bc00-1678e39236d2",
			name: "Gorthenburg",
			code: "GB",
		},
		createdBy: {
			id: "2ed8fc55-79d6-44a2-9e4c-52b451a813e3",
			fullName: "Warehouse Gorthenburg",
			email: "warehouse@gorth.org",
			username: "warehouse.gorthenburg",
			role: UserRole.warehouse,
		},
		items: [
			{
				id: "6a8fc47d-6ed6-45de-a2cf-011b39e933c2",
				purchaseOrderId: "7cb9f496-f472-4424-b5e8-85dae3ebbe65",
				inventoryItemId: "54ed6e95-bbc9-4af7-9902-c9c17d3c3ee1",
				quantity: "10",
				unitPrice: "25000",
				totalPrice: "250000",
				receivedQty: "0",
				notes: null,
				inventoryItem: {
					id: "54ed6e95-bbc9-4af7-9902-c9c17d3c3ee1",
					name: "Bột gạo",
					sku: "SKU-BOT-GAO",
					unit: InventoryUnit.kg,
					unitCost: 25000,
					description: "Bột làm bánh cuốn, bánh xèo",
				},
			},
			{
				id: "22e882a3-eb18-46df-adee-5e34562fef2b",
				purchaseOrderId: "7cb9f496-f472-4424-b5e8-85dae3ebbe65",
				inventoryItemId: "31f0013c-1606-4675-9404-7f0747dbbc11",
				quantity: "18",
				unitPrice: "240000",
				totalPrice: "4320000",
				receivedQty: "0",
				notes: null,
				inventoryItem: {
					id: "31f0013c-1606-4675-9404-7f0747dbbc11",
					name: "Mực ống",
					sku: "SKU-MUC-ONG",
					unit: InventoryUnit.kg,
					unitCost: 240000,
					description: "Mực cho chả mực, mực nhồi thịt",
				},
			},
		],
		_count: { items: 2 },
	},
]

const toNumber = (value: string | number | null | undefined) => {
	const numeric = typeof value === "string" ? Number(value) : value
	return Number.isFinite(numeric) ? Number(numeric) : 0
}

export default function OrderHistoryPage() {
	const router = useRouter()
	const { user } = useUser()
	const { supplierId } = useSupply()
	const role = user?.role
	const [searchQuery, setSearchQuery] = useState("")
	const [statusFilter, setStatusFilter] = useState("all")
	const [dateRange, setDateRange] = useState<DateRange | undefined>({
		from: addDays(new Date(), -30),
		to: new Date(),
	})

	const { data: apiData, isFetching, refetch } = useGetPurchaseOrdersQuery()
	const [confirmPurchaseOrder, { isLoading: isConfirming }] = useConfirmPurchaseOrderMutation()
	const [cancelPurchaseOrder, { isLoading: isCancelling }] = useCancelPurchaseOrderMutation()

	const handleConfirmOrder = async (order: PurchaseOrderDataColumn) => {
		if (!supplierId) {
			toast.error("Chưa xác định nhà cung cấp hiện tại")
			return
		}

		try {
			const expectedDate = new Date()
			expectedDate.setDate(expectedDate.getDate() + 3)

			await confirmPurchaseOrder({
				purchaseOrderId: order.id,
				supplierId,
				confirmedById: user?.id || undefined,
				expectedDate: expectedDate.toISOString(),
				confirmationNotes: "Supplier confirmed from history",
			}).unwrap()
			toast.success("Đã xác nhận đơn đặt hàng")
			refetch()
		} catch {
			toast.error("Không thể xác nhận đơn đặt hàng")
		}
	}

	const handleCancelOrder = async (order: PurchaseOrderDataColumn) => {
		try {
			await cancelPurchaseOrder({
				purchaseOrderId: order.id,
				reason: "Supplier cancelled from history",
				notifySupplier: false,
			}).unwrap()
			toast.success("Đã hủy đơn đặt hàng")
			refetch()
		} catch {
			toast.error("Không thể hủy đơn đặt hàng")
		}
	}

	const sourceOrders = useMemo<PurchaseOrderDataColumn[]>(() => {
		if (Array.isArray(apiData) && apiData.length > 0) return apiData as PurchaseOrderDataColumn[]
		return fallbackOrders
	}, [apiData])

	const filteredOrders = useMemo(() => {
		return sourceOrders.filter((order) => {
			const supplier = order.supplier
			const restaurant = order.restaurant

			const matchesSearch =
				order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
				(supplier?.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
				(restaurant?.name || "").toLowerCase().includes(searchQuery.toLowerCase())

			const matchesStatus = statusFilter === "all" || order.status === (statusFilter as PurchaseOrderStatus)

			let matchesDate = true
			if (dateRange?.from && dateRange?.to) {
				const orderDate = new Date(order.orderDate)
				matchesDate = orderDate >= dateRange.from && orderDate <= dateRange.to
			}

			return matchesSearch && matchesStatus && matchesDate
		})
	}, [sourceOrders, searchQuery, statusFilter, dateRange])

	const totalOrders = filteredOrders.length
	const confirmedOrders = filteredOrders.filter((order) => [PurchaseOrderStatus.confirmed, PurchaseOrderStatus.received].includes(order.status)).length
	const totalAmount = filteredOrders.reduce((sum, order) => sum + toNumber(order.totalAmount), 0)
	const avgOrderAmount = totalOrders ? totalAmount / totalOrders : 0

	const columns: ColumnDef<PurchaseOrderDataColumn>[] = [
		{
			id: "select",
			header: ({ table }) => (
				<Checkbox
					className="w-4.5 h-4.5 ml-2"
					checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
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
			accessorKey: "orderNumber",
			header: "Mã đơn",
			cell: ({ row }) => {
				const order = row.original
				const restaurant = order.restaurant
				return (
					<div>
						<div className="font-medium">{order.orderNumber}</div>
						<div className="text-xs text-muted-foreground">{restaurant?.name || "Nhà hàng"}</div>
					</div>
				)
			},
			size: 200,
		},
		{
			accessorKey: "supplierName",
			header: ({ column }) => (
				<DataTableSortButton column={column} title="Nhà cung cấp" />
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
							<div className="truncate">{row.original.supplier?.name || "Không có tên"}</div>
							<div className="truncate text-xs text-muted-foreground">
								{row.original.supplier?.phone ? `${row.original.supplier.phone} ${row.original.supplier?.email ? `| ${row.original.supplier.email}` : ""}` : "Không có thông tin liên hệ"}
							</div>
						</div>
					</div>
				);
			},
			size: 300,
		},
		{
			accessorKey: "orderDate",
			header: "Ngày đặt",
			cell: ({ row }) => <div className="text-sm">{formatDateTime({ date: row.original.orderDate })}</div>,
			size: 150
		},
		{
			id: "itemsCount",
			header: "Số mặt hàng",
			cell: ({ row }) => <div className="text-center font-medium">{row.original._count?.items ?? row.original.items?.length ?? 0}</div>,
			size: 120
		},
		{
			accessorKey: "totalAmount",
			header: "Tổng tiền",
			cell: ({ row }) => <div className="text-right font-medium">{formatCurrency({ value: toNumber(row.original.totalAmount) })}</div>,
			size: 120
		},
		{
			accessorKey: "status",
			header: "Trạng thái",
			cell: ({ row }) => (
				<div className="flex items-center justify-center">
					<Badge variant="outline" className={getPurchaseOrderStatusColor(row.original.status)}>
						{getPurchaseOrderStatusLabel(row.original.status, row.original.status)}
					</Badge>
				</div>
			),
			size: 120
		},
		{
			id: "actions",
			size: 64,
			cell: ({ row }) => {
				const order = row.original
				const canSupplierUpdate = role === UserRole.supplier
				const canConfirm = order.status === PurchaseOrderStatus.sent
				const canCancel = ![PurchaseOrderStatus.received, PurchaseOrderStatus.cancelled].includes(order.status)
				const detailPath = role === UserRole.supplier
					? `/supplier/order/${order.id}`
					: `/warehouse/supplier/order/history/${order.id}`

				return (
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="ghost" className="h-8 w-8 p-0">
								<span className="sr-only">Mở menu</span>
								<MoreHorizontal className="h-4 w-4" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuItem onClick={() => router.push(detailPath)}>
								<Eye className="mr-2 h-4 w-4" />
								Xem chi tiết
							</DropdownMenuItem>
							{canSupplierUpdate && canConfirm && (
								<DropdownMenuItem onClick={() => handleConfirmOrder(order)} disabled={isConfirming}>
									<CheckCircle className="mr-2 h-4 w-4" />
									Xác nhận đơn
								</DropdownMenuItem>
							)}
							{canSupplierUpdate && canCancel && (
								<DropdownMenuItem onClick={() => handleCancelOrder(order)} disabled={isCancelling}>
									<XCircle className="mr-2 h-4 w-4" />
									Hủy đơn
								</DropdownMenuItem>
							)}
						</DropdownMenuContent>
					</DropdownMenu>
				)
			},
		},
	]

	const exportToCSV = () => {
		const csvData = filteredOrders.map((order) => ({
			"Mã đơn": order.orderNumber,
			"Nhà cung cấp": order.supplier?.name || "Nhà cung cấp",
			"Nhà hàng": order.restaurant?.name || "Nhà hàng",
			"Trạng thái": getPurchaseOrderStatusLabel(order.status, order.status),
			"Ngày đặt": formatDateTime({ date: order.orderDate }),
			"Tổng tiền": toNumber(order.totalAmount),
		}))
		console.log("Xuất CSV:", csvData)
	}

	return (
		<div className="space-y-6">
			<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
				<StatsBox
					title="Tổng đơn"
					description="Số lượng đơn hàng"
					color="professional-purple"
					stats={totalOrders}
					icon={Package}
				/>
				<StatsBox
					title="Xác nhận/Đã nhận"
					description="Đơn đã xác nhận"
					color="professional-green"
					stats={confirmedOrders}
					icon={TrendingUp}
				/>
				<StatsBox
					title="Tổng giá trị"
					description="Tổng giá trị đơn hàng"
					color="professional-yellow"
					stats={formatCurrency({ value: totalAmount, notation: "compact" })}
					icon={DollarSign}
				/>
				<StatsBox
					title="Giá trị TB/đơn"
					description="Giá trị trung bình"
					color="professional-orange"
					stats={formatCurrency({ value: avgOrderAmount, notation: "compact" })}
					icon={CalendarDays}
				/>
			</div>

			<Card>
				<CardContent>
					<div className="space-y-4">
						<div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4">
							<div className="flex-1">
								<Input
									placeholder="Tìm theo mã đơn, nhà cung cấp, nhà hàng..."
									value={searchQuery}
									onChange={(event) => setSearchQuery(event.target.value)}
								/>
							</div>
							<DatePickerWithRange date={dateRange} onDateChange={setDateRange} />
						</div>
					</div>
				</CardContent>
			</Card>

			<DataTable
				columns={columns}
				data={filteredOrders}
				max="supplierName"
				search={{
					column: "orderNumber",
					placeholder: "Tìm kiếm mã đơn...",
				}}
				filter={[
					{
						column: "status",
						title: "Trạng thái",
						options: [
							// { value: "all", label: "Tất cả" },
							{ value: PurchaseOrderStatus.draft, label: getPurchaseOrderStatusLabel(PurchaseOrderStatus.draft) },
							{ value: PurchaseOrderStatus.sent, label: getPurchaseOrderStatusLabel(PurchaseOrderStatus.sent) },
							{ value: PurchaseOrderStatus.confirmed, label: getPurchaseOrderStatusLabel(PurchaseOrderStatus.confirmed) },
							{ value: PurchaseOrderStatus.partiallyReceived, label: getPurchaseOrderStatusLabel(PurchaseOrderStatus.partiallyReceived) },
							{ value: PurchaseOrderStatus.received, label: getPurchaseOrderStatusLabel(PurchaseOrderStatus.received) },
							{ value: PurchaseOrderStatus.cancelled, label: getPurchaseOrderStatusLabel(PurchaseOrderStatus.cancelled) },
						]
					}
				]}
				onReload={refetch}
				// actions={[
				//   {
				//     icon: <Download className="h-4 w-4" />,
				//     label: "Xuất CSV",
				//     onClick: exportToCSV,
				//   },
				// ]}
				// isLoading={isFetching}
			/>

		</div>
	)
}
