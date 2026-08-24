"use client"

import React, { Suspense, useEffect, useMemo } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Building2, Package, Search, Utensils } from "lucide-react"
import { MenuItemCard } from "@/components/element/menu"
import {
	SearchIngredientList,
	SearchIngredientDataColumn,
	SearchRestaurantList,
	SearchRestaurantDataColumn,
} from "@/components/element/search-result"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/element/pill-tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MenuItemDataColumn } from "@/lib/interfaces"
import { useSearchQuery } from "@/state/api"
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form"
import { useForm } from "react-hook-form"

type SearchPayload = {
	menuItems?: { data?: unknown[] } | unknown[]
	restaurants?: { data?: unknown[] } | unknown[]
	ingredients?: { data?: unknown[] } | unknown[]
}

const getList = <T,>(value: unknown): T[] => {
	if (Array.isArray(value)) return value as T[]
	if (value && typeof value === "object") {
		const record = value as Record<string, unknown>
		if (Array.isArray(record.data)) return record.data as T[]
		if (Array.isArray(record.items)) return record.items as T[]
	}
	return []
}

function ResultPageContent() {
	const router = useRouter();
	const searchParams = useSearchParams()
	const query = searchParams.get("q") || searchParams.get("query") || ""

	const {
		data,
		isLoading,
		isFetching,
	} = useSearchQuery(
		{ q: query },
		{
			skip: !query,
			refetchOnFocus: true,
			refetchOnReconnect: true,
		}
	)

	const form = useForm<{ q: string }>({
		defaultValues: {
			q: query,
		},
	})

	useEffect(() => {
		form.setValue("q", query)
	}, [form, query])

	const onSubmit = ({ q }: { q: string }) => {
		router.push(`/result?q=${encodeURIComponent(q.trim())}`)
	}
	
	const payload = (data ?? {}) as SearchPayload

	const menuItems = useMemo<MenuItemDataColumn[]>(() => getList<MenuItemDataColumn>(payload.menuItems), [payload.menuItems])
	const restaurants = useMemo<SearchRestaurantDataColumn[]>(
		() => getList<SearchRestaurantDataColumn>(payload.restaurants),
		[payload.restaurants]
	)
	const ingredients = useMemo<SearchIngredientDataColumn[]>(
		() => getList<SearchIngredientDataColumn>(payload.ingredients),
		[payload.ingredients]
	)

	const renderEmptyKeyword = (icon: React.ReactNode) => (
		<div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-lg border bg-background p-8 text-center">
			{icon}
			<h3 className="text-lg font-semibold">Nhập từ khoá để tìm kiếm</h3>
			<p className="text-sm text-muted-foreground">Hãy quay lại trang chủ và nhập món ăn, nhà hàng hoặc nguyên liệu.</p>
			<Button asChild variant="outline">
				<Link href="/">Quay lại trang chủ</Link>
			</Button>
		</div>
	)

	return (
		<section className="space-y-4">
			<Tabs defaultValue="menu" className="w-full">
				<div className="rounded-lg border bg-card p-4">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<div>
							<h1 className="text-xl font-semibold">Kết quả tìm kiếm</h1>
							<p className="text-sm text-muted-foreground">
								{query ? `Từ khoá: “${query}”` : "Chưa có từ khoá tìm kiếm"}
							</p>
						</div>

						<div className="flex items-center gap-2">
							<Form {...form}>
								<form
									onSubmit={form.handleSubmit(onSubmit)}
									className="flex items-center gap-2">
									<FormField
										control={form.control}
										name="q"
										render={({ field }) => (
											<FormItem>
												<FormControl>
													<div className="relative">
														<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
														<Input
															{...field}
															placeholder="Tìm món ăn, nhà hàng, nguyên liệu..."
															className="w-[260px] pl-9"
														/>
													</div>
												</FormControl>
											</FormItem>
										)}
									/>
									<Button type="submit" className="gap-2">
										<Search className="h-4 w-4" />
										Tìm kiếm
									</Button>
								</form>
							</Form>
							<TabsList
								className="" // w-full gap-2 rounded-xl border border-border p-2 sm:w-auto
							>
								<TabsTrigger value="menu" className="">Món ăn</TabsTrigger>
								<TabsTrigger value="restaurant" className="">Nhà hàng</TabsTrigger>
								<TabsTrigger value="ingredient" className="">Nguyên liệu</TabsTrigger>
							</TabsList>
						</div>
					</div>
				</div>

				<TabsContent value="menu" className="mt-4">
					{!query ? (
						renderEmptyKeyword(<Utensils className="h-10 w-10 text-primary" />)
					) : isLoading || isFetching ? (
						<div className="rounded-lg border bg-background p-10 text-center text-sm text-muted-foreground">
							Đang tải kết quả món ăn...
						</div>
					) : menuItems.length === 0 ? (
						<div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-lg border bg-background p-8 text-center">
							<Utensils className="h-10 w-10 text-primary" />
							<h3 className="text-lg font-semibold">Không tìm thấy món ăn</h3>
							<p className="text-sm text-muted-foreground">Hãy thử từ khoá khác.</p>
						</div>
					) : (
						<div className="grid grid-cols-1 gap-5 md:grid-cols-3 xl:grid-cols-5">
							{menuItems.map((item) => (
								<MenuItemCard key={item.id} item={item} />
							))}
						</div>
					)}
				</TabsContent>

				<TabsContent value="restaurant" className="mt-4">
					{!query ? (
						renderEmptyKeyword(<Building2 className="h-10 w-10 text-primary" />)
					) : isLoading || isFetching ? (
						<div className="rounded-lg border bg-background p-10 text-center text-sm text-muted-foreground">
							Đang tải kết quả nhà hàng...
						</div>
					) : (
						<SearchRestaurantList data={restaurants} />
					)}
				</TabsContent>

				<TabsContent value="ingredient" className="mt-4">
					{!query ? (
						renderEmptyKeyword(<Package className="h-10 w-10 text-primary" />)
					) : isLoading || isFetching ? (
						<div className="rounded-lg border bg-background p-10 text-center text-sm text-muted-foreground">
							Đang tải kết quả nguyên liệu...
						</div>
					) : (
						<SearchIngredientList data={ingredients} />
					)}
				</TabsContent>
			</Tabs>
		</section>
	)
}

export default function ResultPage() {
	return (
		<Suspense fallback={null}>
			<ResultPageContent />
		</Suspense>
	)
}
