import React, { useEffect, useMemo, useState } from 'react';
import {
  Banknote,
  BookOpen,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  Plus,
  ReceiptText,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Button as GlisseButton, Checkbox, Sheet, Stepper } from 'glisse';
import { useAccounting } from '../context/AccountingContext';
import { Invoice, InvoiceItem, Product } from '../types/accounting';
import {
  buildWhatsAppShareUrl,
  formatInvoiceShareText,
  formatMoney,
  formatWeight,
  getTodayShamsi,
  toPersianDigits,
} from '../lib/format';
import { generateMoadianTaxId22 } from '../lib/apexExtensions';
import { SmartSearchCombobox, SmartSearchOption } from './SmartSearchCombobox';
import { MoneyInput } from './ui/MoneyInput';

type PosPaymentMode = 'cash' | 'bank' | 'credit';

interface PosCartLine {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface QuickPosSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAfterCreate?: (invoice: Invoice) => void;
  onOpenFullInvoices?: () => void;
}

export const QuickPosSheet: React.FC<QuickPosSheetProps> = ({
  open,
  onOpenChange,
  onAfterCreate,
  onOpenFullInvoices,
}) => {
  const {
    products,
    parties,
    partyBalances,
    invoices,
    profile,
    createInvoice,
    showToast,
  } = useAccounting();
  const preferredCurrencyUnit = profile.currencyUnit;

  const customerParties = useMemo(
    () => parties.filter((p) => p.partyType === 'customer' || p.partyType === 'both'),
    [parties]
  );

  const defaultPartyId = useMemo(
    () => customerParties[0]?.id ?? parties[0]?.id ?? '',
    [customerParties, parties]
  );

  const [partyId, setPartyId] = useState<string>('');
  const [cartLines, setCartLines] = useState<PosCartLine[]>([]);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [applyVat, setApplyVat] = useState<boolean>(true);
  const [paymentMode, setPaymentMode] = useState<PosPaymentMode>('bank');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [pickerProductId, setPickerProductId] = useState<string>('');
  const [createdReceipt, setCreatedReceipt] = useState<Invoice | null>(null);

  useEffect(() => {
    if (!open) return;
    if (!partyId && defaultPartyId) {
      setPartyId(defaultPartyId);
    }
  }, [open, partyId, defaultPartyId]);

  const resetForNextSale = () => {
    setCartLines([]);
    setDiscountAmount(0);
    setPickerProductId('');
    setCreatedReceipt(null);
    if (defaultPartyId) setPartyId(defaultPartyId);
  };

  const partyOptions = useMemo<SmartSearchOption[]>(
    () =>
      (customerParties.length > 0 ? customerParties : parties).map((p) => {
        const bal = partyBalances.get(p.id) ?? 0;
        const metaText =
          bal === 0
            ? 'تسویه'
            : `${formatMoney(Math.abs(bal), preferredCurrencyUnit)} (${bal > 0 ? 'بدهکار' : 'بستانکار'})`;
        const metaTone: SmartSearchOption['metaTone'] =
          bal === 0 ? 'default' : bal > 0 ? 'negative' : 'positive';
        return {
          id: p.id,
          code: p.code,
          label: p.name,
          sublabel: p.phone ? `تلفن: ${toPersianDigits(p.phone)}` : 'مشتری فروش سریع',
          meta: metaText,
          metaTone,
          keywords: `${p.code} ${p.name} ${p.phone ?? ''}`,
        };
      }),
    [customerParties, parties, partyBalances, preferredCurrencyUnit]
  );

  const productOptions = useMemo<SmartSearchOption[]>(
    () =>
      products.map((pr) => ({
        id: pr.id,
        code: pr.sku,
        label: pr.name,
        sublabel: `${pr.warehouse || 'انبار مرکزی'} · موجودی: ${formatWeight(pr.stock)} ${pr.unit}`,
        meta: formatMoney(pr.sellPrice, preferredCurrencyUnit),
        metaTone: pr.stock > 0 ? 'positive' : 'negative',
        keywords: `${pr.sku} ${pr.name} ${pr.yarnCount ?? ''} ${pr.lotNumber ?? ''}`,
      })),
    [products, preferredCurrencyUnit]
  );

  const topQuickProducts = useMemo(
    () =>
      [...products]
        .filter((p) => p.sellPrice > 0)
        .sort((a, b) => b.stock - a.stock)
        .slice(0, 4),
    [products]
  );

  const addProductToCart = (product: Product) => {
    const defaultStep = product.kgPerCarton && product.kgPerCarton > 0 ? product.kgPerCarton : 1;
    setCartLines((prev) => {
      const existing = prev.find((l) => l.productId === product.id);
      if (existing) {
        return prev.map((l) =>
          l.productId === product.id
            ? { ...l, quantity: Math.round((l.quantity + defaultStep) * 100) / 100 }
            : l
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          quantity: defaultStep,
          unitPrice: product.sellPrice || product.buyPrice || 0,
        },
      ];
    });
    setCreatedReceipt(null);
  };

  const updateLineQuantity = (productId: string, nextQty: number) => {
    const safeQty = Math.max(0, Math.round(nextQty * 100) / 100);
    if (safeQty <= 0) {
      setCartLines((prev) => prev.filter((l) => l.productId !== productId));
      return;
    }
    setCartLines((prev) =>
      prev.map((l) => (l.productId === productId ? { ...l, quantity: safeQty } : l))
    );
  };

  const computedSummary = useMemo(() => {
    const items: InvoiceItem[] = [];
    let subtotal = 0;
    let vatTotal = 0;

    cartLines.forEach((line) => {
      const product = products.find((p) => p.id === line.productId);
      if (!product || line.quantity <= 0) return;
      const gross = Math.round(line.quantity * line.unitPrice);
      subtotal += gross;
      const vatAmount = applyVat && !product.vatExempt ? Math.round(gross * 0.1) : 0;
      vatTotal += vatAmount;
      const cartonCount =
        product.kgPerCarton && product.kgPerCarton > 0
          ? Math.round((line.quantity / product.kgPerCarton) * 100) / 100
          : undefined;
      const bobbinCount =
        cartonCount !== undefined && product.bobbinsPerCarton
          ? Math.round(cartonCount * product.bobbinsPerCarton)
          : undefined;

      items.push({
        productId: product.id,
        sku: product.sku,
        productName: product.name,
        unit: product.unit,
        quantity: line.quantity,
        secondaryUnit: product.secondaryUnit,
        kgPerCarton: product.kgPerCarton,
        cartonCount,
        bobbinUnit: product.bobbinUnit,
        bobbinCount,
        lotNumber: product.lotNumber,
        unitPrice: line.unitPrice,
        discount: 0,
        vatAmount,
        lineTotal: gross + vatAmount,
      });
    });

    const safeDiscount = Math.min(Math.max(0, Math.round(discountAmount)), subtotal);
    const ratioAfterDiscount = subtotal > 0 ? Math.max(0, subtotal - safeDiscount) / subtotal : 0;
    const adjustedVat = Math.round(vatTotal * ratioAfterDiscount);
    const grandTotal = Math.max(0, subtotal - safeDiscount + adjustedVat);

    return {
      items,
      subtotal,
      safeDiscount,
      vatAmount: adjustedVat,
      grandTotal,
    };
  }, [cartLines, products, discountAmount, applyVat]);

  const selectedParty = useMemo(
    () => parties.find((p) => p.id === partyId) ?? customerParties[0] ?? parties[0],
    [parties, customerParties, partyId]
  );

  const handleSettleAndSave = async () => {
    if (computedSummary.items.length === 0) {
      showToast('حداقل یک قلم کالا به سبد فروش سریع اضافه کنید.');
      return;
    }
    if (!selectedParty) {
      showToast('طرف‌حساب برای صدور فاکتور یافت نشد.');
      return;
    }

    const today = getTodayShamsi();
    const numberPrefix = `S-${profile.fiscalYear}-`;
    const maxExistingSeq = invoices.reduce((maxVal, inv) => {
      if (inv.invoiceNumber.startsWith(numberPrefix)) {
        const tail = Number(inv.invoiceNumber.slice(numberPrefix.length));
        if (Number.isFinite(tail) && tail > maxVal) return tail;
      }
      return maxVal;
    }, 100);
    const invoiceNumber = `${numberPrefix}${Math.max(101, maxExistingSeq + 1)}`;
    const taxSerial = generateMoadianTaxId22(invoiceNumber, today, profile.economicCode);
    const grandTotal = computedSummary.grandTotal;
    const paidCash = paymentMode === 'cash' ? grandTotal : 0;
    const paidBank = paymentMode === 'bank' ? grandTotal : 0;
    const creditAmount = paymentMode === 'credit' ? grandTotal : 0;

    setSubmitting(true);
    try {
      const created = await createInvoice({
        invoiceNumber,
        taxSerial,
        invoiceType: 'sale',
        date: today,
        partyId: selectedParty.id,
        partyName: selectedParty.name,
        warehouse:
          products.find((p) => p.id === computedSummary.items[0]?.productId)?.warehouse ||
          'انبار مرکزی',
        subtotal: computedSummary.subtotal,
        discount: computedSummary.safeDiscount,
        vatAmount: computedSummary.vatAmount,
        grandTotal,
        paidCash,
        paidBank,
        paidCheque: 0,
        creditAmount,
        status: creditAmount === 0 ? 'settled' : 'issued',
        items: computedSummary.items,
      });

      setCreatedReceipt(created);
      onAfterCreate?.(created);
      showToast(`فاکتور فروش سریع ${created.invoiceNumber} ثبت و تسویه شد.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'ثبت فاکتور فروش سریع ناموفق بود.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappShareUrl = useMemo(() => {
    if (!createdReceipt) return '';
    const text = formatInvoiceShareText({
      companyName: profile.companyName,
      invoiceNumber: createdReceipt.invoiceNumber,
      invoiceTypeLabel: 'فاکتور فروش سریع (POS)',
      date: createdReceipt.date,
      partyName: createdReceipt.partyName,
      warehouse: createdReceipt.warehouse,
      items: createdReceipt.items,
      subtotal: createdReceipt.subtotal,
      discount: createdReceipt.discount,
      vatAmount: createdReceipt.vatAmount,
      grandTotal: createdReceipt.grandTotal,
      creditAmount: createdReceipt.creditAmount,
      unit: preferredCurrencyUnit,
    });
    return buildWhatsAppShareUrl(text, selectedParty?.phone);
  }, [createdReceipt, profile.companyName, preferredCurrencyUnit, selectedParty?.phone]);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="فروش سریع و صندوق موبایل (POS)"
      handle
      closeButton
      fullWidth
      snapPoints={[0.88, 0.96]}
    >
      <div
        dir="rtl"
        className="px-4 pb-6 pt-1 space-y-4 max-h-[78dvh] overflow-y-auto overscroll-y-contain text-right"
      >
        {createdReceipt ? (
          <div className="space-y-4 py-2">
            <div className="rounded-2xl border border-emerald-300/80 dark:border-emerald-700/70 bg-emerald-50/85 dark:bg-emerald-950/40 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span className="text-sm font-extrabold">
                  فاکتور {createdReceipt.invoiceNumber} با موفقیت صادر شد
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">مشتری: </span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {createdReceipt.partyName}
                  </span>
                </div>
                <div className="text-left">
                  <span className="text-slate-500 dark:text-slate-400">جمع کل: </span>
                  <span className="font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {formatMoney(createdReceipt.grandTotal, preferredCurrencyUnit)}
                  </span>
                </div>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">
                نحوه تسویه:{' '}
                {createdReceipt.creditAmount > 0
                  ? 'نسیه دفتری (سند حسابداری ثبت شد)'
                  : createdReceipt.paidCash > 0
                    ? 'تسویه نقدی صندوق'
                    : 'تسویه کارت‌خوان / بانکی'}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/75 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100/80 transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>ارسال رسید در واتساپ</span>
              </a>
              <GlisseButton
                variant="filled"
                tint="#0f766e"
                onClick={resetForNextSale}
                icon={<RotateCcw />}
              >
                فاکتور سریع بعدی
              </GlisseButton>
            </div>

            {onOpenFullInvoices && (
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  onOpenFullInvoices();
                }}
                className="w-full py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                مشاهده در دفتر فاکتورها و چاپ رسمی
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Customer selector */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                طرف‌حساب / مشتری
              </label>
              <SmartSearchCombobox
                mode="picker"
                options={partyOptions}
                value={selectedParty?.id ?? ''}
                onSelect={(opt) => setPartyId(opt.id)}
                placeholder="انتخاب یا جستجوی سریع مشتری..."
                compact
              />
            </div>

            {/* Product search & quick chips */}
            <div className="space-y-2">
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                افزودن سریع کالا به سبد صندوق
              </label>
              <SmartSearchCombobox
                mode="picker"
                options={productOptions}
                value={pickerProductId}
                onSelect={(opt) => {
                  const found = products.find((p) => p.id === opt.id);
                  if (found) {
                    addProductToCart(found);
                    setPickerProductId('');
                  }
                }}
                placeholder="نام کالا، کد SKU یا شماره لات را بنویسید..."
              />
              {topQuickProducts.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {topQuickProducts.map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      onClick={() => addProductToCart(pr)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-white/[0.05] hover:bg-teal-50/80 dark:hover:bg-teal-950/40 text-[11px] font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3 text-teal-600 dark:text-teal-400 shrink-0" />
                      <span className="truncate max-w-[140px]">{pr.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cart lines */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-teal-600" />
                  <span>اقلام انتخاب‌شده ({toPersianDigits(cartLines.length)})</span>
                </span>
                {cartLines.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCartLines([])}
                    className="text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    خالی کردن سبد
                  </button>
                )}
              </div>

              {cartLines.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300/80 dark:border-white/15 py-6 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  برای شروع، یک کالا را از کادر بالا انتخاب یا لمس کنید.
                </div>
              ) : (
                <div className="space-y-2">
                  {cartLines.map((line) => {
                    const pr = products.find((p) => p.id === line.productId);
                    if (!pr) return null;
                    return (
                      <div
                        key={pr.id}
                        className="rounded-2xl border border-slate-200/85 dark:border-white/10 bg-white/75 dark:bg-white/[0.04] p-3 flex flex-wrap items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {pr.name}
                          </div>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                            فی: {formatMoney(line.unitPrice, preferredCurrencyUnit)} / {pr.unit}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <div dir="ltr" className="shrink-0">
                            <Stepper
                              size="sm"
                              value={line.quantity}
                              min={0}
                              step={pr.kgPerCarton && pr.kgPerCarton > 0 ? pr.kgPerCarton : 1}
                              onValueChange={(nextVal) => updateLineQuantity(pr.id, nextVal)}
                              aria-label={`تنظیم مقدار ${pr.name}`}
                            />
                          </div>
                          <div className="w-20">
                            <MoneyInput
                              value={line.quantity}
                              allowDecimal
                              onValueChange={(val) => updateLineQuantity(pr.id, val)}
                              aria-label={`مقدار ${pr.name}`}
                              className="w-full text-center px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold tabular-nums"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => updateLineQuantity(pr.id, 0)}
                            aria-label={`حذف ${pr.name}`}
                            className="w-8 h-8 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Discount + VAT row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  تخفیف کل فاکتور (ریال)
                </label>
                <MoneyInput
                  value={discountAmount}
                  onValueChange={(val) => setDiscountAmount(Math.max(0, Math.round(val)))}
                  placeholder="۰"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-code tabular-nums"
                />
              </div>
              <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.04] cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-200">
                <Checkbox
                  checked={applyVat}
                  onCheckedChange={setApplyVat}
                />
                <span>احتساب ۱۰٪ مالیات ارزش افزوده</span>
              </label>
            </div>

            {/* Payment method cards */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                روش تسویه فوری صندوق
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    id: 'bank' as const,
                    label: 'کارت‌خوان / بانک',
                    icon: CreditCard,
                  },
                  {
                    id: 'cash' as const,
                    label: 'نقدی صندوق',
                    icon: Banknote,
                  },
                  {
                    id: 'credit' as const,
                    label: 'نسیه دفتری',
                    icon: BookOpen,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMode(opt.id)}
                      className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl border text-[11px] font-bold transition-all cursor-pointer ${
                        active
                          ? 'border-teal-600 bg-teal-50/90 dark:bg-teal-950/45 text-teal-700 dark:text-teal-300 shadow-sm'
                          : 'border-slate-200/80 dark:border-white/10 bg-white/65 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate max-w-full">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Totals & CTA */}
            <div className="rounded-2xl border border-slate-200/85 dark:border-white/10 bg-slate-900 text-white p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>جمع اقلام / مالیات:</span>
                <span className="tabular-nums">
                  {formatMoney(computedSummary.subtotal, preferredCurrencyUnit)}
                  {computedSummary.vatAmount > 0 &&
                    ` + ${formatMoney(computedSummary.vatAmount, preferredCurrencyUnit)}`}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-white/15 pt-2">
                <span className="text-xs font-bold inline-flex items-center gap-1.5">
                  <ReceiptText className="w-4 h-4 text-emerald-400" />
                  <span>مبلغ قابل دریافت:</span>
                </span>
                <span className="text-base font-black text-emerald-400 tabular-nums">
                  {formatMoney(computedSummary.grandTotal, preferredCurrencyUnit)}
                </span>
              </div>
              <GlisseButton
                variant="filled"
                tint="#0f766e"
                loading={submitting}
                disabled={computedSummary.items.length === 0 || submitting}
                onClick={handleSettleAndSave}
                className="w-full justify-center"
                icon={<Sparkles />}
              >
                ثبت و تسویه آنی فاکتور
              </GlisseButton>
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
};
