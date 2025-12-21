'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Organization } from '@/constants/interfaces';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useState, useEffect } from 'react';

// Mock data
const mockOrganizations: Record<string, Organization> = {
  'org-1': {
    id: 'org-1',
    name: 'ABC Restaurant Group',
    code: 'ABC_RG',
    description: 'Restaurant group with multiple branches across the city',
    ownerId: 'owner-1',
    logoUrl: 'https://example.com/logo.png',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-12-01'),
    createdById: 'admin-1',
    updatedById: 'admin-1',
    deletedById: null,
    deletedAt: null,
  },
  'org-2': {
    id: 'org-2',
    name: 'XYZ Culinary',
    code: 'XYZ_CUL',
    description: 'Premium restaurant chain with fine dining experience',
    ownerId: 'owner-2',
    logoUrl: null,
    createdAt: new Date('2024-02-15'),
    updatedAt: new Date('2024-11-20'),
    createdById: 'admin-2',
    updatedById: 'admin-2',
    deletedById: null,
    deletedAt: null,
  },
};

interface OrganizationDetailPageProps {
  params: {
    id: string;
  };
}

export default function OrganizationDetailPage({
  params,
}: OrganizationDetailPageProps) {
  const router = useRouter();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate API call
    const timeout = setTimeout(() => {
      const org = mockOrganizations[params.id];
      if (org) {
        setOrganization(org);
        setError(null);
      } else {
        setError('Tổ chức không tồn tại');
      }
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timeout);
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="container mx-auto py-10">
        <div className="text-center">
          <p className="text-gray-500">Đang tải thông tin...</p>
        </div>
      </div>
    );
  }

  if (error || !organization) {
    return (
      <div className="container mx-auto py-10">
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Lỗi</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">{error || 'Không thể tải tổ chức'}</p>
            <Link href="/administrator/organization">
              <Button variant="outline">Quay lại danh sách</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">{organization.name}</h1>
            <Badge variant="default">Hoạt động</Badge>
          </div>
          <p className="text-gray-600">Mã: <span className="font-mono">{organization.code}</span></p>
        </div>
        <div className="space-x-2">
          <Link href={`/administrator/organization/edit/${organization.id}`}>
            <Button>Chỉnh sửa</Button>
          </Link>
          <Link href="/administrator/organization">
            <Button variant="outline">Quay lại</Button>
          </Link>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* Left Column - Main Info */}
        <div className="col-span-2 space-y-6">
          {/* General Information */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin chung</CardTitle>
              <CardDescription>Thông tin cơ bản về tổ chức</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Tên tổ chức</p>
                  <p className="text-base font-semibold">{organization.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Mã tổ chức</p>
                  <p className="text-base font-mono font-semibold">{organization.code}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Mô tả</p>
                <p className="text-base">{organization.description || '—'}</p>
              </div>
              {organization.logoUrl && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Logo</p>
                  <img
                    src={organization.logoUrl}
                    alt={organization.name}
                    className="h-20 w-20 object-cover rounded border"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Restaurants */}
          <Card>
            <CardHeader>
              <CardTitle>Nhà hàng</CardTitle>
              <CardDescription>Danh sách nhà hàng thuộc tổ chức này</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500 text-center py-8">
                Chưa có nhà hàng nào được tạo
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Metadata */}
        <div className="space-y-6">
          {/* System Information */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin hệ thống</CardTitle>
              <CardDescription>Metadata</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">ID</p>
                <p className="text-xs font-mono bg-gray-100 p-2 rounded break-all">
                  {organization.id}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Chủ tổ chức</p>
                <p className="text-xs font-mono bg-gray-100 p-2 rounded break-all">
                  {organization.ownerId}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Người tạo</p>
                <p className="text-xs font-mono bg-gray-100 p-2 rounded break-all">
                  {organization.createdById}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Ngày tạo</p>
                <p className="text-sm">
                  {format(new Date(organization.createdAt), 'dd/MM/yyyy HH:mm', {
                    locale: vi,
                  })}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Cập nhật lần cuối</p>
                <p className="text-sm">
                  {format(new Date(organization.updatedAt), 'dd/MM/yyyy HH:mm', {
                    locale: vi,
                  })}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Hành động</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full" variant="outline">
                Sao chép ID
              </Button>
              <Button className="w-full" variant="destructive">
                Xóa tổ chức
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
