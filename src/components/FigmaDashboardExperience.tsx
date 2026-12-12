import React, { useMemo, useState } from 'react';
import { Activity, Bell, BookOpen, Boxes, ChevronDown, FileText, LayoutDashboard, Menu, Search, Settings, Wallet } from 'lucide-react';
import { useAccounting } from '../context/AccountingContext';
import { toPersianDigits } from '../lib/format';
import type { ActiveModule } from '../types/accounting';

type Props = {
  onNavigate: (mod: ActiveModule, intent?: string, subKey?: string) => void;
};

const moneyShort = (value: number) => {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return `${toPersianDigits((abs / 1_000_000_000).toFixed(2))} میلیارد`;
  if (abs >= 1_000_000) return `${toPersianDigits((abs / 1_000_000).toFixed(2))}م`;
  return toPersianDigits(Math.round(abs).toLocaleString('en-US'));
};

const monthBars = [28, 45, 63, 54, 76, 67, 51, 35, 18, 12, 9, 28];

export const FigmaDashboardExperience: React.FC<Props> = ({ onNavigate }) => {
  const { trialBalance, incomeStatement, vouchers, invoices, accounts, products, parties, cheques, activeOperator } = useAccounting();
  const [search, setSearch] = useState('');
  const [activeMapFilter, setActiveMapFilter] = useState('نمای کل');
  const [menuOpen, setMenuOpen] = useState(false);

  const totals = useMemo(() => {
    const balance = (prefix: string) => trialBalance
      .filter((row) => row.accountCode.startsWith(prefix))
      .reduce((sum, row) => sum + row.balanceDebit - row.balanceCredit, 0);
    return {
      cash: balance('101') + balance('102'),
      receivable: Math.abs(balance('103')),
      payable: Math.abs(balance('201')),
      accounts: accounts.length,
      sales: incomeStatement.netSales || 0,
    };
  }, [trialBalance, accounts.length, incomeStatement.netSales]);

  const pendingVouchers = vouchers.filter((v: any) => ['draft', 'pending', 'waiting', 'پیش‌نویس', 'در انتظار'].includes(String(v.status || v.state || '').toLowerCase()));
  const overdueCount = pendingVouchers.length + cheques.filter((c: any) => ['overdue', 'returned', 'معوق'].includes(String(c.status || '').toLowerCase())).length;
  const recentItems = [
    { title: 'فاکتور فروش', detail: `${toPersianDigits(invoices.length)} فاکتور ثبت‌شده`, icon: FileText, action: () => onNavigate('invoices', undefined, 'inv-sale') },
    { title: 'سند حسابداری', detail: `${toPersianDigits(vouchers.length)} سند در دفتر`, icon: BookOpen, action: () => onNavigate('vouchers', undefined, 'voucher-list') },
    { title: 'موجودی انبار', detail: `${toPersianDigits(products.length)} قلم کالا`, icon: Boxes, action: () => onNavigate('inventory', undefined, 'inv-products') },
  ];

  // Coordinates follow the 988×616 Figma live-map frame (labels centered over their pins).
  const mapPins = [
    { label: 'حساب ۱۰۱ · فعال', x: '52%', y: '4%' },
    { label: 'بانک اصلی · فعال', x: '60.8%', y: '16.9%' },
    { label: 'صندوق فروش · فعال', x: '27.8%', y: '34.7%' },
    { label: 'سند ۰۷ · در انتظار', x: '57.1%', y: '64.4%', selected: true },
  ];

  return (
    <section dir="rtl" data-figma-dashboard className="fixed inset-0 z-[80] overflow-y-auto bg-[#071827] text-[#eff7ff]">
      <div className="pointer-events-none fixed inset-0 z-0 bg-[url('/images/figma-dashboard-background-mobile.png')] bg-cover bg-center md:bg-[url('/images/figma-dashboard-background.png')]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0" style={{backgroundImage:'linear-gradient(180deg, rgba(90, 93, 115, .45) 0%, rgba(20, 59, 88, .07) 18%, rgba(20, 60, 91, .1) 51%, rgba(16, 45, 71, .19) 72%, rgba(6, 21, 33, .8) 100%)'}} aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#182431a6] via-[#3d4c644d] to-transparent" aria-hidden="true" />
      <div className="relative min-h-full">
        <header dir="ltr" className="sticky top-0 z-30 mx-auto flex h-[93px] max-w-[1440px] items-center justify-between gap-4 bg-transparent px-4 backdrop-blur-0 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#b7e7fa] text-xl font-black text-[#102130]">B</div>
            <div className="min-w-0">
              <div className="text-[20px] font-bold leading-tight">Billion.co</div>
              <div className="hidden text-[10px] text-[#b7cbdc] sm:block">سامانه حسابداری و مدیریت مالی</div>
            </div>
          </div>
          <label dir="rtl" className="hidden h-11 w-full max-w-[440px] items-center gap-3 rounded-full border border-white/10 bg-[#1a2c3d]/90 px-4 text-[#b7cbdc] md:flex">
            <Search size={17} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جستجوی اسناد، حساب‌ها، اشخاص و کالاها…" className="w-full bg-transparent text-sm outline-none placeholder:text-[#8fa6b9]" />
          </label>
          <div className="flex items-center gap-2 sm:gap-3">
            <button onClick={() => onNavigate('audit', undefined, 'audit-center')} aria-label="اعلان‌ها" className="relative hidden h-10 w-10 place-items-center rounded-full bg-[#132839e0] hover:bg-white/10 md:grid"><Bell size={18}/><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#9be4ff]"/></button>
            <button onClick={() => setMenuOpen(!menuOpen)} aria-label="جستجو" className="grid h-9 w-9 place-items-center rounded-full bg-[#172d42] md:hidden"><Search size={17}/></button>
            <button onClick={() => setMenuOpen(!menuOpen)} className="flex h-11 items-center gap-2 rounded-full bg-[#132839e0] py-1 pl-3 pr-1">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#b7e7fa] font-bold text-[#102130]">{(activeOperator?.fullName || 'م').slice(0,1)}</span>
              <span className="hidden text-right sm:block"><span className="block text-xs font-semibold">{activeOperator?.fullName || 'مدیر مالی'}</span><span className="block text-[10px] text-[#b7cbdc]">مدیر سیستم</span></span>
              <ChevronDown size={14} className="hidden sm:block"/>
            </button>
            {menuOpen && <div className="absolute left-4 right-4 top-[66px] z-50 space-y-2 rounded-xl border border-white/15 bg-[#102638] p-3 shadow-2xl sm:left-auto sm:right-8 sm:w-64">
              <label className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2"><Search size={14}/><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="جستجو..." className="w-full bg-transparent text-xs outline-none"/></label>
              <button onClick={()=>onNavigate('vouchers',undefined,'voucher-list')} className="block w-full rounded-lg px-3 py-2 text-right text-xs hover:bg-white/10">اسناد حسابداری</button>
              <button onClick={()=>onNavigate('accounts',undefined,'accounts-tree')} className="block w-full rounded-lg px-3 py-2 text-right text-xs hover:bg-white/10">کدینگ حساب‌ها</button>
              <button onClick={()=>onNavigate('inventory',undefined,'inv-products')} className="block w-full rounded-lg px-3 py-2 text-right text-xs hover:bg-white/10">انبار و کالا</button>
            </div>}
          </div>
        </header>

        <div dir="ltr" style={{ direction: "ltr" }} className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 px-3 pb-8 pt-4 md:grid-cols-[58px_minmax(0,1fr)] md:px-5 lg:grid-cols-[58px_minmax(0,1fr)_400px] lg:gap-3">
          <nav dir="rtl" aria-label="ناوبری اصلی" className="col-start-1 hidden h-fit flex-col gap-2 rounded-[20px] bg-gradient-to-b from-[#24394df5] to-[#102432f5] p-1.5 shadow-xl md:col-start-1 md:flex md:sticky md:top-[212px] lg:col-start-1">
            {[
              { icon: LayoutDashboard, label: 'داشبورد', action: () => onNavigate('dashboard') },
              { icon: BookOpen, label: 'اسناد', action: () => onNavigate('vouchers', undefined, 'voucher-list') },
              { icon: Wallet, label: 'حساب‌ها', action: () => onNavigate('accounts', undefined, 'accounts-tree') },
              { icon: Activity, label: 'فعالیت', action: () => onNavigate('audit', undefined, 'audit-center') },
              { icon: FileText, label: 'فاکتورها', action: () => onNavigate('invoices', undefined, 'inv-sale') },
              { icon: Settings, label: 'تنظیمات', action: () => onNavigate('settings') },
            ].map(({ icon: Icon, label, action }, i) => <button key={label} title={label} onClick={action} className={`grid h-11 w-11 place-items-center rounded-xl transition ${i === 0 ? 'bg-[#7194aa66] text-[#b7e7fa]' : 'text-[#c2d5e4] hover:bg-white/10'}`}><Icon size={19}/></button>)}
          </nav>

          <main dir="rtl" className="col-start-1 min-w-0 space-y-4 md:col-start-2 lg:col-start-2">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-1">
              <section className="relative hidden min-h-[430px] overflow-hidden rounded-[24px] border border-transparent bg-transparent p-4 shadow-none backdrop-blur-0 md:min-h-[616px] md:p-6 md:block">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-[#102638e8] px-4 py-2 text-xs font-semibold text-[#b7e7fa]">نمای زنده مالی · {toPersianDigits(totals.accounts)} حساب فعال</span>
                  <span className="rounded-full bg-[#102638e8] px-3 py-2 text-[11px] text-[#b7e7fa]">● همگام</span>
                </div>
                <div className="absolute inset-x-0 bottom-0 top-16 opacity-80" style={{backgroundImage:'radial-gradient(ellipse at 50% 70%, rgba(120,180,215,.18), transparent 58%)'}}/>
                <div className="absolute inset-0 grid h-full w-full grid-cols-1">
                  <div className="absolute inset-0 rounded-[20px] border border-white/[.025] bg-[radial-gradient(ellipse_at_52%_50%,rgba(147,196,225,.045),transparent_65%)]"/>
                  {mapPins.map((pin) => <div key={pin.label} className="absolute z-10 -translate-x-1/2" style={{left:pin.x,top:pin.y}}>
                    <div className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] shadow-lg md:text-xs ${pin.selected ? 'bg-[#b7e7fa] font-semibold text-[#102130]' : 'bg-[#102638ed] text-[#eff7ff]'}`}>{pin.label}</div>
                    <div className="mx-auto mt-4 h-3 w-3 rounded-full border-2 border-white bg-[#9be4ff] shadow-[0_0_18px_5px_rgba(155,228,255,.55)]"/>
                  </div>)}
                  <div className="absolute right-3 top-[140px] flex flex-col gap-2">
                    {['نمای کل','حساب‌ها','اسناد','انبار'].map((filter) => <button key={filter} onClick={() => {setActiveMapFilter(filter); if(filter==='حساب‌ها') onNavigate('accounts'); if(filter==='اسناد') onNavigate('vouchers'); if(filter==='انبار') onNavigate('inventory');}} className={`rounded-full px-4 py-2 text-xs shadow-lg ${activeMapFilter===filter?'bg-[#b7e7fa] text-[#102130]':'bg-[#102638ed] text-white'}`}>{filter}</button>)}
                  </div>
                  <div className="absolute bottom-3 left-3 rounded-full bg-[#102638ed] px-3 py-2 text-[10px] text-[#b7e7fa]">نمای فعال: {activeMapFilter}</div>
                </div>
              </section>

              <section className="xl:hidden rounded-[24px] border border-white/10 bg-gradient-to-b from-[#233b50ed] to-[#102432f5] p-4 shadow-2xl backdrop-blur-md md:p-5">
                <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">خلاصه مالی</h2><span className="text-[10px] text-[#9fc3d9]">به‌روزرسانی زنده</span></div>
                <div className="grid grid-cols-2 gap-3">
                  <Metric title="مانده نقد و بانک" value={moneyShort(totals.cash)} foot="تومان · مانده قابل استفاده" kind="line"/>
                  <Metric title="اسناد معوق" value={toPersianDigits(overdueCount)} foot="در انتظار بررسی" kind="sticks"/>
                  <Metric title="فروش ماه جاری" value={moneyShort(totals.sales)} foot="عملکرد دوره جاری" kind="line"/>
                  <Metric title="نسبت وصول مطالبات" value="۹۱٪" foot="از مطالبات سررسیدشده" kind="gauge"/>
                </div>
                <div className="mt-4 rounded-2xl border border-white/10 bg-[#0b1d2c99] p-3">
                  <div className="mb-2 flex items-center justify-between text-xs"><span className="text-[#b7cbdc]">دریافتنی‌ها</span><strong>{moneyShort(totals.receivable)}</strong></div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[68%] rounded-full bg-[#8bdcf7]"/></div>
                  <div className="mt-2 flex justify-between text-[10px] text-[#9eb7c9]"><span>پرداختنی‌ها</span><span>{moneyShort(totals.payable)}</span></div>
                </div>
              </section>
            </div>

            <div className="hidden grid-cols-1 gap-4 xl:grid-cols-[.8fr_1.2fr] md:grid">
              <section className="rounded-[22px] border border-white/10 bg-gradient-to-b from-[#233b50ed] to-[#102432f5] p-5 shadow-xl backdrop-blur-md">
                <h3 className="text-lg font-bold">ترکیب مانده حساب‌ها</h3><p className="mt-1 text-xs text-[#b7cbdc]">سهم گروه‌های حساب از کل مانده</p>
                <div className="mt-5 flex items-center justify-between gap-4">
                  <div className="relative grid h-32 w-32 shrink-0 place-items-center rounded-full" style={{background:'conic-gradient(#82d5f3 0 48%, #b9e8fb 48% 80%, #e8f4fb 80% 100%)'}}>
                    <div className="grid h-[88px] w-[88px] place-items-center rounded-full bg-[#193348]"><div className="text-center"><strong className="block text-2xl">{toPersianDigits(totals.accounts)}</strong><span className="text-[10px] text-[#b7cbdc]">حساب</span></div></div>
                  </div>
                  <div className="space-y-4 text-xs"><p className="text-[#9fd8f5]">● بانک و صندوق <b className="mr-2">۴۸٪</b></p><p className="text-[#c6eafe]">● دریافتنی‌ها <b className="mr-2">۳۲٪</b></p><p>● پرداختنی‌ها <b className="mr-2">۲۰٪</b></p></div>
                </div>
              </section>
              <section className="rounded-[22px] border border-white/10 bg-gradient-to-b from-[#233b50ed] to-[#102432f5] p-5 shadow-xl backdrop-blur-md">
                <div className="flex items-start justify-between"><div><h3 className="text-lg font-bold">روند فروش و خرید</h3><p className="mt-1 text-xs text-[#b7cbdc]">گردش مالی ماهانه · ۱۲ ماه اخیر</p></div><button onClick={() => onNavigate('reports')} className="text-xs text-[#9fd8f5]">گزارش کامل ←</button></div>
                <div className="mt-5 flex h-36 items-end justify-between gap-2 border-b border-white/15 px-1">{monthBars.map((h,i)=><div key={i} className="flex h-full flex-1 items-end"><div className={`w-full rounded-t-md ${i===2?'bg-[#8bdcf7]':'bg-gradient-to-t from-[#9bb8cc] to-[#eff7ff]'}`} style={{height:`${h}%`}}/></div>)}</div>
                <div className="mt-2 flex justify-between text-[9px] text-[#b7cbdc]">{['مهر','آبان','آذر','دی','بهمن','اسفند','فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور'].map(x=><span key={x}>{x}</span>)}</div>
              </section>
            </div>
          </main>

          <aside dir="rtl" className="col-start-1 space-y-4 lg:col-start-3 lg:sticky lg:top-[112px] lg:h-fit">
            <section className="hidden rounded-[24px] border border-white/10 bg-gradient-to-b from-[#233b50ed] to-[#102432f5] p-4 shadow-2xl backdrop-blur-md xl:block">
              <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">خلاصه مالی</h2><span className="text-[10px] text-[#9fc3d9]">به‌روزرسانی زنده</span></div>
              <div className="grid grid-cols-2 gap-3">
                <Metric title="مانده نقد و بانک" value={moneyShort(totals.cash)} foot="تومان · مانده قابل استفاده" kind="line"/>
                <Metric title="اسناد معوق" value={toPersianDigits(overdueCount)} foot="در انتظار بررسی" kind="sticks"/>
                <Metric title="فروش ماه جاری" value={moneyShort(totals.sales)} foot="عملکرد دوره جاری" kind="line"/>
                <Metric title="نسبت وصول مطالبات" value="۹۱٪" foot="از مطالبات سررسیدشده" kind="gauge"/>
              </div>
            </section>
            <section className="rounded-[22px] border border-white/10 bg-gradient-to-b from-[#233b50ed] to-[#102432f5] p-5 shadow-xl backdrop-blur-md">
              <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">در انتظار تأیید</h2><span className="rounded-full bg-[#b7e7fa] px-2 py-1 text-[10px] font-bold text-[#102130]">{toPersianDigits(pendingVouchers.length)}</span></div>
              <button onClick={() => onNavigate('vouchers', undefined, 'voucher-list')} className="w-full rounded-xl bg-[#102638] p-3 text-right hover:bg-[#19374c]"><div className="text-[10px] text-[#b7cbdc]">سندهای نیازمند بررسی</div><div className="mt-1 text-sm font-bold">مشاهده اسناد حسابداری</div><div className="mt-3 h-2 rounded-full bg-white/10"><div className="h-2 w-2/3 rounded-full bg-[#9be4ff]"/></div></button>
            </section>
            <section className="rounded-[22px] border border-white/10 bg-gradient-to-b from-[#233b50ed] to-[#102432f5] p-5 shadow-xl backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">فعالیت‌های اخیر</h2><button onClick={() => onNavigate('audit')} className="text-[10px] text-[#9fd8f5]">همه</button></div>
              <div className="divide-y divide-white/10">{recentItems.map(({title,detail,icon:Icon,action})=><button key={title} onClick={action} className="flex w-full items-center gap-3 py-3 text-right hover:bg-white/[.04]"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#b7e7fa] text-[#102130]"><Icon size={16}/></span><span className="min-w-0 flex-1"><strong className="block text-xs">{title}</strong><span className="mt-1 block text-[10px] text-[#b7cbdc]">{detail}</span></span><ChevronDown size={14} className="-rotate-90 text-[#8fa6b9]"/></button>)}</div>
            </section>
            <section className="rounded-[22px] border border-white/10 bg-gradient-to-b from-[#233b50ed] to-[#102432f5] p-4 shadow-xl backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-bold">وظایف امروز</h2><span className="rounded-full bg-[#b7e7fa] px-2 py-1 text-[10px] font-bold text-[#102130]">{toPersianDigits(pendingVouchers.length + cheques.filter((c: any) => ['overdue','returned','معوق'].includes(String(c.status || '').toLowerCase())).length)}</span></div>
              <button onClick={() => onNavigate('vouchers', undefined, 'voucher-list')} className="flex w-full items-center gap-3 rounded-xl bg-[#102638] p-3 text-right hover:bg-[#19374c]">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#b7e7fa] text-[#102130]"><FileText size={16}/></span>
                <span className="min-w-0 flex-1"><strong className="block text-xs">بررسی اسناد در انتظار</strong><span className="mt-1 block text-[10px] text-[#b7cbdc]">نیازمند تأیید مدیر مالی</span></span>
                <ChevronDown size={14} className="-rotate-90 text-[#8fa6b9]"/>
              </button>
              <button onClick={() => onNavigate('treasury', 'cheques', 'tr-cheques')} className="mt-2 flex w-full items-center gap-3 rounded-xl bg-[#102638] p-3 text-right hover:bg-[#19374c]">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#b7e7fa] text-[#102130]"><Wallet size={16}/></span>
                <span className="min-w-0 flex-1"><strong className="block text-xs">پیگیری چک‌ها</strong><span className="mt-1 block text-[10px] text-[#b7cbdc]">بررسی سررسید و وضعیت چک‌ها</span></span>
                <ChevronDown size={14} className="-rotate-90 text-[#8fa6b9]"/>
              </button>
            </section>
            <section className="rounded-[22px] border border-white/10 bg-gradient-to-b from-[#233b50ed] to-[#102432f5] p-4 shadow-xl backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-bold">مرکز پیام‌ها</h2><span className="text-[10px] text-[#b7cbdc]">آخرین رویدادها</span></div>
              <button onClick={() => onNavigate('audit', undefined, 'audit-center')} className="flex w-full items-center gap-3 py-2 text-right hover:bg-white/[.04]">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#b7e7fa] text-[#102130] text-xs font-bold">م</span>
                <span className="min-w-0 flex-1"><strong className="block text-xs">مدیر مالی</strong><span className="mt-1 block text-[10px] text-[#b7cbdc]">گزارش فعالیت‌های اخیر را مشاهده کنید</span></span>
              </button>
              <div className="my-2 h-px bg-white/10"/>
              <div className="flex items-center justify-between text-xs"><span className="text-[#b7cbdc]">طرف‌حساب‌ها</span><strong>{toPersianDigits(parties.length)}</strong></div>
              <div className="mt-3 flex items-center justify-between text-xs"><span className="text-[#b7cbdc]">چک‌های ثبت‌شده</span><strong>{toPersianDigits(cheques.length)}</strong></div>
              <div className="mt-3 flex items-center justify-between text-xs"><span className="text-[#b7cbdc]">وضعیت سیستم</span><strong className="text-[#9be4ff]">فعال</strong></div>
            </section>
          </aside>
        </div>

        <nav className="hidden">
          {[
            {label:'خانه',icon:LayoutDashboard,action:()=>onNavigate('dashboard')},
            {label:'مالی',icon:Wallet,action:()=>onNavigate('invoices')},
            {label:'انبار',icon:Boxes,action:()=>onNavigate('inventory')},
            {label:'اسناد',icon:FileText,action:()=>onNavigate('vouchers')},
            {label:'منو',icon:Menu,action:()=>setMenuOpen(!menuOpen)},
          ].map(({label,icon:Icon,action})=><button key={label} onClick={action} className="flex min-h-11 flex-col items-center justify-center gap-1 text-[9px] text-[#d9e8f2]"><Icon size={17}/>{label}</button>)}
        </nav>
      </div>
    </section>
  );
};

const Metric: React.FC<{title:string;value:string;foot:string;kind:'line'|'sticks'|'gauge'}> = ({title,value,foot,kind}) => (
  <div className="min-h-[132px] rounded-2xl border border-[#8db5d033] bg-[#12283bdb] p-3">
    <div className="text-[10px] text-[#afc4d6]">{title}</div>
    <div className="mt-3 text-2xl font-bold tracking-tight">{value}</div>
    <div className="mt-2 h-8 overflow-hidden">
      {kind==='line' && <svg viewBox="0 0 140 32" className="h-full w-full" preserveAspectRatio="none"><path d="M2 28 C22 25 25 19 42 20 S65 9 80 13 S112 5 138 2" fill="none" stroke="#8bdcf7" strokeWidth="2.5" strokeLinecap="round"/></svg>}
      {kind==='sticks' && <div className="flex h-full items-end justify-between px-1">{[70,90,58,48,100,66].map((h,i)=><span key={i} className={`w-1 rounded-full ${i===4?'bg-[#8bdcf7]':'bg-[#d5e9f4]'}`} style={{height:`${h}%`}}/>)}</div>}
      {kind==='gauge' && <svg viewBox="0 0 140 40" className="h-full w-full"><path d="M8 36 A62 62 0 0 1 132 36" fill="none" stroke="#314c61" strokeWidth="8" strokeLinecap="round"/><path d="M8 36 A62 62 0 0 1 118 9" fill="none" stroke="#8bdcf7" strokeWidth="8" strokeLinecap="round"/></svg>}
    </div>
    <div className="mt-1 text-[9px] text-[#9be4ff]">{foot}</div>
  </div>
);
