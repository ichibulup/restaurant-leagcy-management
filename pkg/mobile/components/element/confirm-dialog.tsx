import React, { ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog';

export interface ConfirmDialogProps {
  trigger?: ReactNode;
  showTrigger?: boolean;
  title?: string;
  description?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  disabled?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onConfirm?: () => Promise<void> | void;
}

export function ConfirmDialog({
  trigger,
  showTrigger = true,
  title = 'Xóa mục này?',
  description = 'Hành động này không thể hoàn tác.',
  confirmText = 'Xóa',
  cancelText = 'Hủy',
  disabled = false,
  open,
  onOpenChange,
  onConfirm,
}: ConfirmDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const isControlled = open !== undefined;
  const dialogOpen = isControlled ? open : internalOpen;

  const setDialogOpen = (nextOpen: boolean) => {
    if (!isControlled) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  async function handleConfirm() {
    try {
      setLoading(true);
      await onConfirm?.();
      setDialogOpen(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
      {showTrigger && (
        <AlertDialogTrigger asChild>
          {trigger ? (
            trigger
          ) : (
            <Button variant="destructive" disabled={disabled}>
              <Text>{confirmText}</Text>
            </Button>
          )}
        </AlertDialogTrigger>
      )}
      <AlertDialogContent className="min-w-full">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-row gap-4">
          <AlertDialogCancel className="flex-1" disabled={loading || disabled}>
            <Text>{cancelText}</Text>
          </AlertDialogCancel>
          <AlertDialogAction
            className="flex-1 bg-destructive"
            onPress={handleConfirm}
            disabled={loading || disabled}
          >
            <Text>{loading ? 'Đang xử lý...' : confirmText}</Text>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
};
