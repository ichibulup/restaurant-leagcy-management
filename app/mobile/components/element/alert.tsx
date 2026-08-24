import React, { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/element/confirm-dialog';
import { Text } from '@/components/ui/text';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type AlertAction = {
  label: string;
  onPress?: () => void;
  variant?: 'default' | 'destructive' | 'outline';
  isCancel?: boolean;
};

export type AlertConfig = {
  title: string;
  description?: string;
  actions?: AlertAction[];
};

const defaultAlert: AlertConfig = {
  title: 'Thông báo',
  description: '',
};

export function useAlertDialog(initial?: AlertConfig) {
  const [alert, setAlert] = useState<AlertConfig>(initial ?? defaultAlert);
  const [isOpen, setIsOpen] = useState(false);

  const showAlert = (config: AlertConfig) => {
    setAlert({ ...defaultAlert, ...config });
    setIsOpen(true);
  };

  const closeAlert = () => setIsOpen(false);

  return {
    alert,
    setAlert,
    isOpen,
    setIsOpen,
    showAlert,
    closeAlert,
  };
}

export function AlertDialogModal({
  isOpen,
  setIsOpen,
  alert,
}: {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  alert: AlertConfig;
}) {
  const actions = alert?.actions?.length
    ? alert.actions
    : [{ label: 'Đóng', isCancel: true }];

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogContent
        className="min-w-full" // self-center
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{alert?.title}</AlertDialogTitle>
          {alert?.description ? (
            <AlertDialogDescription>{alert.description}</AlertDialogDescription>
          ) : null}
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-row gap-4">
          {actions.map((action, index) => {
            const isCancel = action.isCancel || action.variant === 'outline';
            const ActionComponent = isCancel ? AlertDialogCancel : AlertDialogAction;
            const variantClassName =
              !isCancel && action.variant && action.variant !== 'default'
                ? buttonVariants({ variant: action.variant })
                : undefined;
            const actionClassName = cn('flex-1 text-center', variantClassName);

            return (
              <ActionComponent
                key={`${action.label}-${index}`}
                className={actionClassName}
                onPress={() => {
                  setIsOpen(false);
                  action.onPress?.();
                }}
              >
                <Text>{action.label}</Text>
              </ActionComponent>
            );
          })}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
