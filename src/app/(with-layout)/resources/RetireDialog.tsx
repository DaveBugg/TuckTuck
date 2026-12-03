"use client";

// Диалог вывода ресурса из эксплуатации: остановка оплаты с сохранением
// истории платежей + опциональная зачистка доступов.

import React, { useState } from "react";
import { toast } from "sonner";
import { Archive } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { apiJson } from "@/lib/client-api";
import { useI18n } from "@/components/i18n-provider";
import type { ResourceRow } from "./types";

export default function RetireDialog({
  open,
  row,
  onClose,
  onRetired,
}: {
  open: boolean;
  row?: ResourceRow;
  onClose: () => void;
  onRetired: () => void;
}) {
  const { t } = useI18n();
  const [wipe, setWipe] = useState(true);
  const [busy, setBusy] = useState(false);

  if (!row) return null;

  const submit = async () => {
    setBusy(true);
    try {
      await apiJson(`/api/resources/${row.id}/retire`, "POST", {
        wipeData: wipe,
      });
      toast.success(t("res.retire.toast"), {
        description: wipe
          ? t("res.retire.toastWiped")
          : t("res.retire.toastKept"),
      });
      onRetired();
      onClose();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("res.retire.title")}</DialogTitle>
          <DialogDescription className="whitespace-pre-line">
            {t("res.retire.desc", { name: row.name })}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2">
          <Switch checked={wipe} onCheckedChange={setWipe} id="retire-wipe" />
          <Label htmlFor="retire-wipe" className="text-sm font-normal">
            {t("res.retire.wipe")}
          </Label>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            {t("common.cancel")}
          </Button>
          <Button onClick={submit} disabled={busy}>
            <Archive />
            {t("res.retire.action")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
