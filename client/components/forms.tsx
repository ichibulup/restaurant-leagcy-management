"use client"

import { ConfirmDialog } from "@/components/element/confirm-dialog"

export interface DeleteConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmText?: string
  cancelText?: string
  isLoading?: boolean
  onConfirm: () => void | Promise<void>
}

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmText = "Xóa",
  cancelText = "Hủy",
  isLoading = false,
  onConfirm,
}: DeleteConfirmDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      showTrigger={false}
      title={title}
      description={description}
      confirmText={confirmText}
      cancelText={cancelText}
      disabled={isLoading}
      onConfirm={onConfirm}
    />
  )
}
