"use client"

import React, { useState, useEffect, useMemo } from "react"
import { useSearchParams } from "next/navigation"
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  ColumnDef,
} from "@tanstack/react-table"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
// React Table imports
import { DataTablePagination } from "@/components/element/data-table"
import {
  Search,
  Utensils,
  Star,
  Heart,
  Clock,
  Flame,
  ShoppingCart,
  RotateCw,
  Info
} from "lucide-react"
import { MenuItemDataColumn, NavMainItem } from "@/lib/interfaces"
import { MenuItemCard } from "@/components/element/menu"
import { useGetCategoryBySlugQuery, useGetAllMenuItemsQuery } from "@/state/api";
import { toast } from "sonner"
import { cn } from "@/lib/utils";
import { Badge } from "@/components/element/badge";
import { formatCurrency } from "@/lib/utils/formatters";
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarProvider,
} from "@/components/element/sidebar";
import { NavSub } from "@/components/dashboard/nav-main"
import { TextBanner } from "@/components/layout/banner"

type CategoryTreeNode = {
  id: string
  name: string
  slug: string
  children?: CategoryTreeNode[]
}

export default function MenuPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState("popular")
  const searchParams = useSearchParams()

  const {
    data: menuItems = [],
    error,
    refetch: refetchMenuItems,
    isLoading
  } = useGetAllMenuItemsQuery();
  const { data: categories } = useGetCategoryBySlugQuery("fnb");
  const selectedSlug = searchParams.get("slug")

  const navSubItems = useMemo<NavMainItem[]>(() => {
    const root = categories as CategoryTreeNode | undefined
    const levelTwoCategories = root?.children ?? []

    const categoryItems = levelTwoCategories.map((category) => ({
      title: category.name,
      url: "#",
      icon: Utensils,
      items: (category.children ?? []).map((sub) => ({
        title: sub.name,
        url: `/menu?slug=${sub.slug}`,
      })),
    }))

    return [
      {
        title: "Tất cả",
        url: "/menu",
        icon: Utensils,
        items: [],
      },
      ...categoryItems,
    ]
  }, [categories])

  // Xử lý lỗi từ RTK Query
  useEffect(() => {
    if (error) toast.error("Không thể tải danh sách thực đơn");
  }, [error]);

  // Define columns for React Table (used for pagination only)
  const columns: ColumnDef<MenuItemDataColumn>[] = [
    {
      accessorKey: "id",
      header: "ID",
    },
  ]

  // Filter and sort items
  const filteredAndSortedItems = useMemo(() => {
    const filtered = menuItems.filter((item: MenuItemDataColumn) => {
      // Only show available items
      if (!item.isAvailable) return false;

      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
      const matchesCategory =
        !selectedSlug ||
        selectedSlug === "all" ||
        item.category?.slug === selectedSlug

      return matchesSearch && matchesCategory
    })

    // Sort items
    filtered.sort((a: MenuItemDataColumn, b: MenuItemDataColumn) => {
      switch (sortBy) {
        case "price-low":
          return parseFloat(a.price) - parseFloat(b.price)
        case "price-high":
          return parseFloat(b.price) - parseFloat(a.price)
        case "name":
          return a.name.localeCompare(b.name)
        case "popular":
        default:
          // Sort by featured first, then by display order
          if (a.isFeatured && !b.isFeatured) return -1
          if (!a.isFeatured && b.isFeatured) return 1
          return a.displayOrder - b.displayOrder
      }
    })

    return filtered
  }, [menuItems, searchTerm, selectedSlug, sortBy])

  // Create React Table instance for pagination
  const table = useReactTable({
    data: filteredAndSortedItems,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 12,
      },
    },
  })

  return (
    <div className="space-y-6">
      <TextBanner
        image="/background/screen.png"
        title={"Thực đơn"}
        description={"Khám phá các món ăn ngon và đặt trước để có trải nghiệm ẩm thực tuyệt vời tại nhà hàng của chúng tôi"}
      />
      <SidebarProvider className="flex w-full">
        <div className="flex-1 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <aside className="lg:col-span-1">
            <Card className="p-0">
              <SidebarContent className="overflow-visible">
                <NavSub items={navSubItems} />

                {/* {categories.map((group) => (
                <SidebarGroup key={group.id}>
                  <SidebarGroupContent>
                    <Collapsible
                      open={expandedGroups[group.id] ?? false}
                      onOpenChange={(open) => {
                        if (open) {
                          setExpandedGroups({ [group.id]: true })
                          return
                        }

                        setExpandedGroups((prev) => ({
                          ...prev,
                          [group.id]: false,
                        }))
                      }}
                    >
                      <SidebarMenu>
                        <SidebarMenuItem>
                          <CollapsibleTrigger asChild>
                            <SidebarMenuButton>
                              <Utensils className="h-4 w-4" />
                              <span>{group.name}</span>
                              <ChevronDown
                                className={cn(
                                  "ml-auto h-4 w-4 transition-transform duration-200",
                                  (expandedGroups[group.id] ?? false) && "rotate-180"
                                )}
                              />
                            </SidebarMenuButton>
                          </CollapsibleTrigger>

                          <CollapsibleContent>
                            <SidebarMenuSub>
                              {group.children.length > 0 ? (
                                group.children.map((item) => {
                                  const active = selectedCategoryId === item.id
                                  return (
                                    <SidebarMenuSubItem key={item.id}>
                                      <SidebarMenuSubButton asChild isActive={active}>
                                        <button
                                          type="button"
                                          onClick={() => setSelectedCategoryId(item.id)}
                                          className="w-full text-left"
                                        >
                                          <span className="size-2 rounded-full bg-muted-foreground" />
                                          <span>{item.name}</span>
                                        </button>
                                      </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                  )
                                })
                              ) : (
                                <SidebarMenuSubItem>
                                  <SidebarMenuSubButton asChild>
                                    <button
                                      type="button"
                                      className="w-full text-left text-muted-foreground"
                                      disabled
                                    >
                                      <span>Không có danh mục con</span>
                                    </button>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              )}
                            </SidebarMenuSub>
                          </CollapsibleContent>
                        </SidebarMenuItem>
                      </SidebarMenu>
                    </Collapsible>
                  </SidebarGroupContent>
                </SidebarGroup>
              ))} */}

                <SidebarGroup>
                  <SidebarGroupLabel>Lọc nhanh</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <div className="space-y-2 p-2 pt-0 text-sm text-muted-foreground">
                      <div className="flex items-center justify-between">
                        <span>Món hiện có</span>
                        <Badge>{filteredAndSortedItems.length}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Món nổi bật</span>
                        <Badge variant="outline">{filteredAndSortedItems.filter((item) => item.isFeatured).length}</Badge>
                      </div>
                    </div>
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>
            </Card>
          </aside>

          <section className="space-y-6 lg:col-span-4">
            <Card className="flex flex-col gap-2 px-6 md:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-muted-foreground" />
                <Input
                  placeholder="Tìm kiếm món ăn..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={refetchMenuItems}
              >
                <RotateCw className="h-4 w-4" />
              </Button>
              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={(value) => table.setPageSize(Number(value))}
              >
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[4, 8, 12, 24, 48, 100].map((size) => (
                    <SelectItem key={size} value={`${size}`}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Sắp xếp theo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Phổ biến nhất</SelectItem>
                  <SelectItem value="price-low">Giá thấp đến cao</SelectItem>
                  <SelectItem value="price-high">Giá cao đến thấp</SelectItem>
                  <SelectItem value="name">Tên A-Z</SelectItem>
                </SelectContent>
              </Select>
            </Card>

            {isLoading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                {[...Array(12)].map((_, i) => (
                  <Card key={i} className={cn(
                    "group overflow-hidden border-none shadow-sm transition-all duration-300 ease-in-out pt-0",
                    "hover:ring-1 hover:ring-professional-main"
                  )}>
                    <CardHeader className="relative aspect-[4/3] overflow-hidden bg-muted">
                      <div className="flex h-full w-full items-center justify-center bg-secondary/30">
                        <Utensils className="h-12 w-12 text-muted-foreground/40" />
                      </div>
                      <div className="absolute left-4 top-4 flex flex-col gap-2">
                        <Badge className="">
                          <Info className="h-4 w-4 fill-current" /> Đang tải
                        </Badge>
                      </div>

                      <Button
                        size="icon"
                        variant="secondary"
                        disabled
                        className="absolute right-4 top-4 h-6 w-6 rounded-full opacity-0 shadow-sm transition-opacity group-hover:opacity-90 bg-foreground/90 backdrop-blur-sm cursor-pointer"
                      >
                        <Heart className="h-4 w-4 text-professional-main" />
                      </Button>
                    </CardHeader>

                    <CardContent className="px-6">
                      <div className="mb-1 flex items-center justify-between">
                        <CardTitle className="line-clamp-1 text-lg text-transparent font-bold transition-colors">
                          X
                        </CardTitle>
                        <span className="text-xs font-bold uppercase tracking-wider text-transparent">
                          X
                        </span>
                      </div>

                      <p className="line-clamp-1 text-sm text-transparent mb-4 italic">
                        X
                      </p>

                      <div className="flex items-center justify-between text-xs font-medium text-transparent">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            X min
                          </div>
                          <div className="flex items-center gap-1">
                            <Flame className="h-4 w-4" />
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-professional-warning">
                          <Star className="h-4 w-4 fill-current" />
                          <span>4.8</span>
                        </div>
                      </div>
                    </CardContent>

                    <CardFooter className="flex items-center justify-between border-t pt-4">
                      <div className="flex flex-col">
                        <span className="text-transparent line-through leading-none mb-1">
                          {formatCurrency({ value: "100000", currency: "VND" })}X
                        </span>
                        <span className="text-xl font-extrabold text-transparent">
                          X
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="icon"
                          className="cursor-pointer"
                          disabled
                          onClick={() => { }}
                        >
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                {table.getRowModel().rows.map((row) => {
                  const item = row.original
                  return (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                    />
                  )
                })}
              </div>
            )}

            {filteredAndSortedItems.length === 0 && !isLoading && (
              <div className="py-16 text-center">
                <Utensils className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
                <h3 className="mb-2 text-lg font-medium">Không tìm thấy món ăn</h3>
                <p className="text-muted-foreground">Thử tìm kiếm với từ khóa khác</p>
              </div>
            )}

            <Card className="px-6">
              {/* {table.getPageCount() > 1 && (
              <DataTablePagination table={table} />
            )} */}
              <DataTablePagination table={table} />
            </Card>
          </section>
        </div>
      </SidebarProvider>
    </div>
  )
}
