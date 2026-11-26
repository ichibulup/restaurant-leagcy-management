"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/utils/formatters"
import { PurchaseOrderStatus } from "@/lib/interfaces"
import {
  getInventoryCategoryLabel,
  getInventoryStatusColor,
  getInventoryStatusLabel,
  getPurchaseOrderStatusColor,
  getPurchaseOrderStatusLabel,
} from "@/lib/utils/renderers"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { 
  Plus,
  Search,
  Filter,
  Edit,
  Eye,
  Package2,
  AlertTriangle,
  Truck,
  Download,
  Upload,
  BarChart3,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react"
import {
  InventoryBalance,
  InventoryItem,
  InventoryUnit,
  PurchaseOrder,
  PurchaseOrderItem,
  Supplier,
  SupplierStatus,
  Warehouse,
} from "@/lib/interfaces"

export default function InventoryPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false)

  const inventoryItems: InventoryItem[] = [
    {
      id: "inv-1",
      organizationId: "org-1",
      name: "Thịt bò tươi",
      description: "Thịt bò loại 1",
      category: "ingredient",
      unit: InventoryUnit.kg,
      supplierName: "Công ty TNHH Thực phẩm sạch",
      unitCost: "280000",
      isActive: true,
      createdAt: new Date("2025-01-10"),
      updatedAt: new Date("2025-01-18"),
    },
    {
      id: "inv-2",
      organizationId: "org-1",
      name: "Rau xà lách",
      description: "Rau sạch hữu cơ",
      category: "ingredient",
      unit: InventoryUnit.kg,
      supplierName: "Nông trại hữu cơ Đà Lạt",
      unitCost: "35000",
      isActive: true,
      createdAt: new Date("2025-01-12"),
      updatedAt: new Date("2025-01-19"),
    },
    {
      id: "inv-3",
      organizationId: "org-1",
      name: "Nước suối",
      category: "beverage",
      unit: InventoryUnit.bottle,
      supplierName: "Lavie",
      unitCost: "8000",
      isActive: true,
      createdAt: new Date("2025-01-11"),
      updatedAt: new Date("2025-01-17"),
    },
    {
      id: "inv-4",
      organizationId: "org-1",
      name: "Gạo tẻ",
      category: "ingredient",
      unit: InventoryUnit.kg,
      supplierName: "Gạo sạch Mekong",
      unitCost: "25000",
      isActive: true,
      createdAt: new Date("2025-01-08"),
      updatedAt: new Date("2025-01-15"),
    },
    {
      id: "inv-5",
      organizationId: "org-1",
      name: "Hộp giấy đựng thức ăn",
      category: "packaging",
      unit: InventoryUnit.piece,
      supplierName: "Bao bì An Khang",
      unitCost: "3500",
      isActive: true,
      createdAt: new Date("2025-01-09"),
      updatedAt: new Date("2025-01-16"),
    }
  ]

  const warehouses: Warehouse[] = [
    {
      id: "wh-1",
      restaurantId: "res-1",
      name: "Kho lạnh A1",
      address: "Khu A, tầng 1",
      isActive: true,
      createdAt: new Date("2024-12-01"),
      updatedAt: new Date("2025-01-01"),
    },
    {
      id: "wh-2",
      restaurantId: "res-1",
      name: "Kho B1",
      address: "Khu B, tầng 1",
      isActive: true,
      createdAt: new Date("2024-12-01"),
      updatedAt: new Date("2025-01-01"),
    },
    {
      id: "wh-3",
      restaurantId: "res-1",
      name: "Kho C1",
      address: "Khu C, tầng 1",
      isActive: true,
      createdAt: new Date("2024-12-01"),
      updatedAt: new Date("2025-01-01"),
    }
  ]

  const inventoryBalances: InventoryBalance[] = [
    {
      id: "bal-1",
      restaurantId: "res-1",
      warehouseId: "wh-1",
      inventoryItemId: "inv-1",
      balanceDate: new Date("2025-01-18"),
      openingBalance: "10",
      receivedQty: "40",
      issuedQty: "25",
      adjustedQty: "0",
      closingBalance: "25",
      createdAt: new Date("2025-01-18"),
      updatedAt: new Date("2025-01-18"),
    },
    {
      id: "bal-2",
      restaurantId: "res-1",
      warehouseId: "wh-1",
      inventoryItemId: "inv-2",
      balanceDate: new Date("2025-01-19"),
      openingBalance: "15",
      receivedQty: "20",
      issuedQty: "27",
      adjustedQty: "0",
      closingBalance: "8",
      createdAt: new Date("2025-01-19"),
      updatedAt: new Date("2025-01-19"),
    },
    {
      id: "bal-3",
      restaurantId: "res-1",
      warehouseId: "wh-2",
      inventoryItemId: "inv-3",
      balanceDate: new Date("2025-01-17"),
      openingBalance: "50",
      receivedQty: "150",
      issuedQty: "80",
      adjustedQty: "0",
      closingBalance: "120",
      createdAt: new Date("2025-01-17"),
      updatedAt: new Date("2025-01-17"),
    },
    {
      id: "bal-4",
      restaurantId: "res-1",
      warehouseId: "wh-1",
      inventoryItemId: "inv-4",
      balanceDate: new Date("2025-01-15"),
      openingBalance: "20",
      receivedQty: "0",
      issuedQty: "20",
      adjustedQty: "0",
      closingBalance: "0",
      createdAt: new Date("2025-01-15"),
      updatedAt: new Date("2025-01-15"),
    },
    {
      id: "bal-5",
      restaurantId: "res-1",
      warehouseId: "wh-3",
      inventoryItemId: "inv-5",
      balanceDate: new Date("2025-01-16"),
      openingBalance: "200",
      receivedQty: "1000",
      issuedQty: "300",
      adjustedQty: "0",
      closingBalance: "900",
      createdAt: new Date("2025-01-16"),
      updatedAt: new Date("2025-01-16"),
    }
  ]

  const suppliers: Supplier[] = [
    {
      id: "sup-1",
      organizationId: "org-1",
      name: "Nông trại hữu cơ Đà Lạt",
      status: SupplierStatus.active,
      createdAt: new Date("2024-01-01"),
      updatedAt: new Date("2025-01-01"),
    },
    {
      id: "sup-2",
      organizationId: "org-1",
      name: "Gạo sạch Mekong",
      status: SupplierStatus.active,
      createdAt: new Date("2024-01-01"),
      updatedAt: new Date("2025-01-01"),
    }
  ]

  const purchaseOrders: PurchaseOrder[] = [
    {
      id: "po-2025-001",
      supplierId: "sup-1",
      restaurantId: "res-1",
      orderNumber: "PO-2025-001",
      status: PurchaseOrderStatus.confirmed,
      orderDate: new Date("2025-01-20"),
      expectedDate: new Date("2025-01-23"),
      totalAmount: "2450000",
      createdById: "user-1",
      createdAt: new Date("2025-01-20"),
      updatedAt: new Date("2025-01-20"),
    },
    {
      id: "po-2025-002",
      supplierId: "sup-2",
      restaurantId: "res-1",
      orderNumber: "PO-2025-002",
      status: PurchaseOrderStatus.sent,
      orderDate: new Date("2025-01-21"),
      expectedDate: new Date("2025-01-23"),
      totalAmount: "3500000",
      createdById: "user-1",
      createdAt: new Date("2025-01-21"),
      updatedAt: new Date("2025-01-21"),
    }
  ]

  const purchaseOrderItems: PurchaseOrderItem[] = [
    {
      id: "poi-1",
      purchaseOrderId: "po-2025-001",
      inventoryItemId: "inv-2",
      quantity: "30",
      unitPrice: "35000",
      totalPrice: "1050000",
      receivedQty: "0",
    },
    {
      id: "poi-2",
      purchaseOrderId: "po-2025-001",
      inventoryItemId: "inv-1",
      quantity: "25",
      unitPrice: "28000",
      totalPrice: "700000",
      receivedQty: "0",
    },
    {
      id: "poi-3",
      purchaseOrderId: "po-2025-001",
      inventoryItemId: "inv-4",
      quantity: "15",
      unitPrice: "22000",
      totalPrice: "330000",
      receivedQty: "0",
    },
    {
      id: "poi-4",
      purchaseOrderId: "po-2025-002",
      inventoryItemId: "inv-4",
      quantity: "100",
      unitPrice: "25000",
      totalPrice: "2500000",
      receivedQty: "0",
    },
    {
      id: "poi-5",
      purchaseOrderId: "po-2025-002",
      inventoryItemId: "inv-1",
      quantity: "50",
      unitPrice: "35000",
      totalPrice: "1750000",
      receivedQty: "0",
    }
  ]

  const formatCurrencyValue = (amount: number) =>
    formatCurrency({ value: amount, locales: 'vi-VN' })
  const inventoryById = new Map(inventoryItems.map((item) => [item.id, item]))
  const balanceByItemId = new Map(inventoryBalances.map((balance) => [balance.inventoryItemId, balance]))
  const warehouseById = new Map(warehouses.map((warehouse) => [warehouse.id, warehouse]))
  const supplierById = new Map(suppliers.map((supplier) => [supplier.id, supplier]))
  const purchaseOrderItemsByOrderId = purchaseOrderItems.reduce((acc, item) => {
    const existing = acc.get(item.purchaseOrderId) || []
    existing.push(item)
    acc.set(item.purchaseOrderId, existing)
    return acc
  }, new Map<string, PurchaseOrderItem[]>())

  const inventoryRows = inventoryItems.map((item) => {
    const balance = balanceByItemId.get(item.id)
    const currentStock = Number(balance?.closingBalance ?? 0)
    const minThreshold = Number(balance?.openingBalance ?? 0)
    const maxThreshold = Math.max(minThreshold + Number(balance?.receivedQty ?? 0), minThreshold)
    const status = currentStock <= 0
      ? "out-of-stock"
      : currentStock <= minThreshold
        ? "low-stock"
        : "in-stock"
    const totalValue = currentStock * Number(item.unitCost ?? 0)
    const location = balance ? (warehouseById.get(balance.warehouseId)?.name ?? "N/A") : "N/A"

    return {
      item,
      currentStock,
      minThreshold,
      maxThreshold,
      status,
      totalValue,
      location,
    }
  })

  const filteredItems = inventoryRows.filter((row) => {
    const matchesSearch = row.item.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || row.item.category === selectedCategory
    const matchesStatus = selectedStatus === "all" || row.status === selectedStatus
    return matchesSearch && matchesCategory && matchesStatus
  })

  const inventoryStats = {
    totalItems: inventoryRows.length,
    lowStockItems: inventoryRows.filter((row) => row.status === "low-stock").length,
    outOfStockItems: inventoryRows.filter((row) => row.status === "out-of-stock").length,
    totalValue: inventoryRows.reduce((sum, row) => sum + row.totalValue, 0),
    pendingOrders: purchaseOrders.filter((order) =>
      order.status === PurchaseOrderStatus.draft || order.status === PurchaseOrderStatus.sent
    ).length,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Quản lý kho</h2>
          <p className="text-muted-foreground">
            Theo dõi tồn kho và đặt hàng nguyên vật liệu
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Dialog open={isAddItemModalOpen} onOpenChange={setIsAddItemModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Thêm mặt hàng
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Thêm mặt hàng mới</DialogTitle>
                <DialogDescription>
                  Nhập thông tin chi tiết về mặt hàng mới
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="itemName">Tên mặt hàng</Label>
                    <Input id="itemName" placeholder="Nhập tên mặt hàng" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Danh mục</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn danh mục" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ingredient">Nguyên liệu</SelectItem>
                        <SelectItem value="beverage">Đồ uống</SelectItem>
                        <SelectItem value="packaging">Bao bì</SelectItem>
                        <SelectItem value="equipment">Thiết bị</SelectItem>
                        <SelectItem value="cleaning">Vệ sinh</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="unit">Đơn vị</Label>
                    <Input id="unit" placeholder="kg, lít, cái..." />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="minThreshold">Tồn kho tối thiểu</Label>
                    <Input id="minThreshold" type="number" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxThreshold">Tồn kho tối đa</Label>
                    <Input id="maxThreshold" type="number" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="unitCost">Giá đơn vị</Label>
                    <Input id="unitCost" type="number" placeholder="VND" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supplier">Nhà cung cấp</Label>
                    <Input id="supplier" placeholder="Tên nhà cung cấp" />
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsAddItemModalOpen(false)}>
                    Hủy
                  </Button>
                  <Button onClick={() => setIsAddItemModalOpen(false)}>
                    Thêm mặt hàng
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Tổng mặt hàng</p>
                <p className="text-2xl font-bold">{inventoryStats.totalItems}</p>
              </div>
              <Package2 className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Sắp hết hàng</p>
                <p className="text-2xl font-bold text-yellow-600">{inventoryStats.lowStockItems}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Hết hàng</p>
                <p className="text-2xl font-bold text-red-600">{inventoryStats.outOfStockItems}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Giá trị tồn kho</p>
                <p className="text-2xl font-bold">{formatCurrencyValue(inventoryStats.totalValue)}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Đơn chờ xử lý</p>
                <p className="text-2xl font-bold text-orange-600">{inventoryStats.pendingOrders}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="inventory" className="space-y-4">
        <TabsList>
          <TabsTrigger value="inventory">Tồn kho</TabsTrigger>
          <TabsTrigger value="orders">Đơn đặt hàng</TabsTrigger>
          <TabsTrigger value="suppliers">Nhà cung cấp</TabsTrigger>
          <TabsTrigger value="reports">Báo cáo</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Tìm kiếm mặt hàng..." 
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Danh mục" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả danh mục</SelectItem>
                    <SelectItem value="ingredient">Nguyên liệu</SelectItem>
                    <SelectItem value="beverage">Đồ uống</SelectItem>
                    <SelectItem value="packaging">Bao bì</SelectItem>
                    <SelectItem value="equipment">Thiết bị</SelectItem>
                    <SelectItem value="cleaning">Vệ sinh</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả trạng thái</SelectItem>
                    <SelectItem value="in-stock">Còn hàng</SelectItem>
                    <SelectItem value="low-stock">Sắp hết</SelectItem>
                    <SelectItem value="out-of-stock">Hết hàng</SelectItem>
                    <SelectItem value="expired">Hết hạn</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-2" />
                  Lọc nâng cao
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Inventory List */}
          <div className="space-y-4">
            {filteredItems.map((row) => (
              <Card key={row.item.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium text-lg">{row.item.name}</h4>
                          <Badge variant="outline" className={getInventoryStatusColor(row.status)}>
                            {getInventoryStatusLabel(row.status)}
                          </Badge>
                          <Badge variant="secondary">
                            {getInventoryCategoryLabel(row.item.category || "unknown")}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                          <div>
                            <span className="font-medium">Tồn kho:</span> {row.currentStock} {row.item.unit}
                          </div>
                          <div>
                            <span className="font-medium">Giá trị:</span> {formatCurrencyValue(row.totalValue)}
                          </div>
                          <div>
                            <span className="font-medium">Nhà cung cấp:</span> {row.item.supplierName || "N/A"}
                          </div>
                          <div>
                            <span className="font-medium">Vị trí:</span> {row.location}
                          </div>
                        </div>

                        {/* Stock Level Progress */}
                        <div className="mt-3">
                          <div className="flex justify-between text-xs text-muted-foreground mb-1">
                            <span>Mức tồn kho</span>
                            <span>{row.currentStock}/{row.maxThreshold} {row.item.unit}</span>
                          </div>
                          <Progress 
                            value={row.maxThreshold > 0 ? (row.currentStock / row.maxThreshold) * 100 : 0}
                            className="h-2"
                          />
                          <div className="flex justify-between text-xs text-muted-foreground mt-1">
                            <span>Tối thiểu: {row.minThreshold}</span>
                            <span>Tối đa: {row.maxThreshold}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        Chi tiết
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-2" />
                        Sửa
                      </Button>
                      <Button variant="outline" size="sm">
                        <Package2 className="h-4 w-4 mr-2" />
                        Đặt hàng
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="orders" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Đơn đặt hàng</h3>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Tạo đơn đặt hàng
            </Button>
          </div>

          <div className="space-y-4">
            {purchaseOrders.map((order) => {
              const supplierName = supplierById.get(order.supplierId)?.name || "N/A"
              const orderItems = purchaseOrderItemsByOrderId.get(order.id) || []
              const itemList = orderItems
                .map((item) => {
                  const itemName = inventoryById.get(item.inventoryItemId)?.name || "N/A"
                  return `${itemName} (${item.quantity})`
                })
                .join(", ")

              return (
                <Card key={order.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium text-lg">{order.orderNumber}</h4>
                          <Badge className={getPurchaseOrderStatusColor(order.status)}>
                            {getPurchaseOrderStatusLabel(order.status)}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Nhà cung cấp:</span>
                            <p className="font-medium">{supplierName}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Ngày đặt:</span>
                            <p className="font-medium">{new Date(order.orderDate).toLocaleDateString('vi-VN')}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Giao dự kiến:</span>
                            <p className="font-medium">
                              {order.expectedDate
                                ? new Date(order.expectedDate).toLocaleDateString('vi-VN')
                                : "N/A"}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Tổng tiền:</span>
                            <p className="font-medium">{formatCurrencyValue(Number(order.totalAmount))}</p>
                          </div>
                        </div>

                        <div>
                          <span className="text-sm text-muted-foreground">Danh sách mặt hàng:</span>
                          <p className="text-sm">{itemList || "N/A"}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          Xem
                        </Button>
                        {order.status === PurchaseOrderStatus.sent && (
                          <Button size="sm">
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Xác nhận
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="suppliers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Nhà cung cấp</CardTitle>
              <CardDescription>Quản lý thông tin nhà cung cấp</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Truck className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">Tính năng quản lý nhà cung cấp</p>
                <p className="text-sm text-muted-foreground">Đang phát triển</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Báo cáo tồn kho</CardTitle>
                <CardDescription>Thống kê chi tiết về tình hình kho</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Tỷ lệ mặt hàng còn đủ</span>
                    <span className="font-medium">78%</span>
                  </div>
                  <Progress value={78} className="h-2" />
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Tỷ lệ sắp hết hàng</span>
                    <span className="font-medium">15%</span>
                  </div>
                  <Progress value={15} className="h-2" />
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Tỷ lệ hết hàng</span>
                    <span className="font-medium">7%</span>
                  </div>
                  <Progress value={7} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Xu hướng nhập hàng</CardTitle>
                <CardDescription>Phân tích mua sắm theo thời gian</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-48 flex items-center justify-center bg-muted/10 rounded-lg">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">Biểu đồ xu hướng</p>
                    <p className="text-sm text-muted-foreground">Chart.js integration</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
