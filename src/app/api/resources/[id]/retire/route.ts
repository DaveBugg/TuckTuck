import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { toApiError } from "@/lib/list-query";
import { visibilityWhere } from "@/lib/resources";
import { tForRequest } from "@/lib/i18n/server";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Вывод из эксплуатации: ресурс больше не оплачивается и не напоминает о себе
 * (isActive=false гасит напоминания, итоги и мониторинг), но история платежей
 * остаётся и продолжает светиться в прошлом.
 *
 * wipeData=true стирает то, что больше не нужно и опасно держать: доступы
 * (ResourceCredential) и SSH-поля с токеном агента. Название, тип, сумма,
 * период, даты и сетевые идентификаторы (ip/domain/url) остаются — это
 * идентичность ресурса для истории.
 *
 * Обратной операции нет как кнопки: «вернуть» = включить isActive в форме
 * редактирования. Стёртые доступы возвратом не восстанавливаются — это
 * сознательно одностороннее действие.
 */
export async function POST(req: Request, ctx: Ctx) {
  const t = tForRequest(req);
  try {
    const me = await requirePermission("resources.manage");
    const { id } = await ctx.params;

    const found = await prisma.resource.findFirst({
      where: { id, ...visibilityWhere(me) },
      select: { id: true, isActive: true },
    });
    if (!found) {
      return NextResponse.json({ error: t("err.notFound") }, { status: 404 });
    }

    const b = await req.json().catch(() => ({}));
    const wipeData = !!b.wipeData;

    // Токен агента отзываем всегда: выведенная машина не должна слать метрики
    // под старым токеном — иначе «выведенный» ресурс продолжил бы жить в
    // мониторинге.
    const data: Record<string, unknown> = {
      isActive: false,
      agentToken: "",
    };
    if (wipeData) {
      data.sshHost = "";
      data.sshPort = 22;
      data.sshUser = "root";
      data.sshFingerprint = "";
    }

    await prisma.$transaction([
      ...(wipeData
        ? [prisma.resourceCredential.deleteMany({ where: { resourceId: id } })]
        : []),
      // Напоминания отключаем отдельной строкой: resource.isActive фильтрует
      // их на уровне ресурса, но сроки у мёртвого ресурса — мусорное состояние,
      // которое при возврате придётся вспоминать заново. Честнее выключить явно.
      prisma.paymentReminder.updateMany({
        where: { resourceId: id },
        data: { isActive: false },
      }),
      prisma.resource.update({ where: { id }, data }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (e) {
    return toApiError(e, t);
  }
}
