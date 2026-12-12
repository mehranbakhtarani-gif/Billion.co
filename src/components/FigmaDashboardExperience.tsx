import React, { useMemo, useState } from 'react';
import { Activity, Bell, BookOpen, Boxes, ChevronDown, FileText, LayoutDashboard, Menu, Search, Settings, Wallet } from 'lucide-react';
import { useAccounting } from '../context/AccountingContext';
import { toPersianDigits } from '../lib/format';
import type { ActiveModule } from '../types/accounting';

type Props = {
  onNavigate: (mod: ActiveModule, intent?: string, subKey?: string) => void;
  onSwitchToClassic: () => void;
};

const moneyShort = (value: number) => {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return `${toPersianDigits((abs / 1_000_000_000).toFixed(2))} میلیارد`;
  if (abs >= 1_000_000) return `${toPersianDigits((abs / 1_000_000).toFixed(2))}م`;
  return toPersianDigits(Math.round(abs).toLocaleString('en-US'));
};

const monthBars = [36, 63, 88, 77, 105, 91, 68, 41, 7, 5, 9, 32];

export const FigmaDashboardExperience: React.FC<Props> = ({ onNavigate, onSwitchToClassic }) => {
  const { trialBalance, incomeStatement, vouchers, invoices, accounts, products, cheques, activeOperator } = useAccounting();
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
    { label: '● حساب ۱۰۱ · فعال', x: '52%', y: '19.5%' },
    { label: '● بانک اصلی · فعال', x: '60.8%', y: '32.3%' },
    { label: '● صندوق فروش · فعال', x: '27.8%', y: '50.2%' },
    { label: '● سند ۰۷ · در انتظار', x: '57.1%', y: '79.9%', selected: true },
  ];

  return (
    <section dir="rtl" data-figma-dashboard className="fixed inset-0 z-[2147483000] overflow-y-auto bg-[#071827] text-[#eff7ff]">
      <picture className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <source media="(max-width: 767px)" srcSet={import.meta.env.BASE_URL + 'images/figma-dashboard-background-mobile.png'} />
        <img
          src={import.meta.env.BASE_URL + 'images/figma-dashboard-background.png'}
          alt=""
          className="h-full w-full object-cover object-center"
        />
      </picture>
      <div className="pointer-events-none absolute inset-0 z-10" style={{backgroundImage:'linear-gradient(180deg, rgba(90, 93, 115, .45) 0%, rgba(20, 59, 88, .07) 18%, rgba(20, 60, 91, .1) 51%, rgba(16, 45, 71, .19) 72%, rgba(6, 21, 33, .8) 100%)'}} aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-[#182431a6] via-[#3d4c644d] to-transparent" aria-hidden="true" />
      <div className="relative z-20 min-h-full">
        <header dir="ltr" className="sticky top-0 z-30 mx-auto flex h-[92px] max-w-[1600px] items-center justify-start gap-4 bg-transparent px-4 backdrop-blur-0 md:px-8 lg:px-11">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#b7e7fa] text-xl font-black text-[#102130]">B</div>
            <div className="min-w-0">
              <div className="text-[20px] font-bold leading-tight">Billion.co</div>
              <div className="hidden text-[10px] text-[#b7cbdc] sm:block">سامانه حسابداری و مدیریت مالی</div>
            </div>
          </div>
          <label dir="rtl" className="ml-8 hidden h-11 w-full max-w-[440px] items-center gap-3 rounded-full border border-white/10 bg-[#1a2c3d]/90 px-4 text-[#b7cbdc] md:flex">
            <Search size={17} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جستجوی اسناد، حساب‌ها، اشخاص و کالاها…" className="w-full bg-transparent text-sm outline-none placeholder:text-[#8fa6b9]" />
          </label>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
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
              <button onClick={onSwitchToClassic} className="block w-full rounded-lg px-3 py-2 text-right text-xs text-[#9be4ff] hover:bg-white/10">بازگشت به داشبورد پیشرفته</button>
            </div>}
          </div>
        </header>

        <div dir="ltr" style={{ direction: "ltr" }} className="mx-auto grid max-w-[1600px] grid-cols-1 gap-4 px-3 pb-8 pt-4 md:px-5 lg:absolute lg:inset-0 lg:mx-0 lg:block lg:max-w-none lg:px-0 lg:pb-0 lg:pt-0">
          <nav dir="rtl" aria-label="ناوبری اصلی" className="absolute left-[22px] top-[120px] z-20 hidden flex-col gap-2 rounded-[24px] bg-[#102638e8] p-2 shadow-xl md:flex lg:top-[212px]">
            {[
              { icon: LayoutDashboard, label: 'داشبورد', action: () => onNavigate('dashboard') },
              { icon: BookOpen, label: 'اسناد', action: () => onNavigate('vouchers', undefined, 'voucher-list') },
              { icon: Wallet, label: 'حساب‌ها', action: () => onNavigate('accounts', undefined, 'accounts-tree') },
              { icon: Activity, label: 'فعالیت', action: () => onNavigate('audit', undefined, 'audit-center') },
              { icon: FileText, label: 'فاکتورها', action: () => onNavigate('invoices', undefined, 'inv-sale') },
              { icon: Settings, label: 'تنظیمات', action: () => onNavigate('settings') },
            ].map(({ icon: Icon, label, action }, i) => <button key={label} title={label} onClick={action} className={`grid h-11 w-11 place-items-center rounded-xl transition ${i === 0 ? 'bg-[#7194aa66] text-[#b7e7fa]' : 'text-[#c2d5e4] hover:bg-white/10'}`}><Icon size={19}/></button>)}
          </nav>

          <main dir="rtl" className="col-start-1 min-w-0 space-y-4 lg:absolute lg:left-0 lg:top-[95px] lg:h-[616px] lg:w-[988px] lg:space-y-0">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-1 lg:absolute lg:inset-0 lg:block">
              <section className="relative mt-[3px] hidden min-h-[430px] overflow-hidden rounded-[24px] border border-transparent bg-transparent p-4 shadow-none backdrop-blur-0 md:min-h-[616px] md:p-6 md:block lg:absolute lg:inset-0 lg:mt-0 lg:h-[616px] lg:min-h-0 lg:p-0">
                <div className="absolute left-[92px] top-[19px] flex h-[30px] w-[222px] items-center justify-center rounded-full bg-[#132839e0] text-xs font-semibold text-[#b7e7fa]">نمای زنده مالی · {toPersianDigits(totals.accounts)} حساب فعال</div>
                <div className="absolute left-[792px] top-[89px] flex h-[30px] w-[146px] items-center justify-center rounded-full bg-[#132839e0] text-xs text-[#b7e7fa]">◉ همگام</div>
                <div className="absolute inset-x-0 bottom-0 top-16 opacity-80" style={{backgroundImage:'radial-gradient(ellipse at 50% 70%, rgba(120,180,215,.18), transparent 58%)'}}/>
                <div className="absolute inset-0 grid h-full w-full grid-cols-1">
                  <div className="absolute inset-0 rounded-[20px] border border-white/[.025] bg-[radial-gradient(ellipse_at_52%_50%,rgba(147,196,225,.045),transparent_65%)]"/>
                  {mapPins.map((pin) => <div key={pin.label} className="absolute z-10 -translate-x-1/2" style={{left:pin.x,top:pin.y}}>
                    <div className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] shadow-lg md:text-xs ${pin.selected ? 'bg-[#b7e7fa] font-semibold text-[#102130]' : 'bg-[#102638ed] text-[#eff7ff]'}`}>{pin.label}</div>
                    <div className="mx-auto mt-4 h-3 w-3 rounded-full border-2 border-white bg-[#9be4ff] shadow-[0_0_18px_5px_rgba(155,228,255,.55)]"/>
                  </div>)}
                  <div className="absolute right-3 top-[230px] flex flex-col gap-2 lg:right-[27px] lg:top-[240px]">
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

            <div dir="ltr" className="hidden grid-cols-1 gap-4 md:grid lg:absolute lg:left-[83px] lg:top-[614px] lg:ml-0 lg:mt-0 lg:w-[899px] lg:max-w-none lg:grid-cols-[378px_507px] lg:gap-[14px]">
              <section dir="rtl" className="relative h-[262px] rounded-[20px] border border-white/10 bg-gradient-to-b from-[#233b50ed] to-[#112434f5] p-4 shadow-xl backdrop-blur-md">
                <h3 className="absolute right-[18px] top-[14px] text-[21px] font-semibold leading-[31px]">ترکیب مانده حساب‌ها</h3>
                <p className="absolute right-[18px] top-[45px] text-[13px] leading-[19px] text-[#b7cbdc]">سهم گروه‌های حساب از کل مانده</p>
                <div className="absolute left-[22px] top-[98px] grid h-[132px] w-[136px] place-items-center">
                  <svg viewBox="0 0 140 140" className="absolute inset-0 h-full w-full -rotate-[125deg]">
                    <circle cx="70" cy="70" r="54" fill="none" stroke="#29465b" strokeWidth="8" strokeDasharray="250 340" strokeLinecap="round"/>
                    <circle cx="70" cy="70" r="43" fill="none" stroke="#29465b" strokeWidth="7" strokeDasharray="184 270" strokeLinecap="round"/>
                    <circle cx="70" cy="70" r="32" fill="none" stroke="#29465b" strokeWidth="6" strokeDasharray="161 201" strokeLinecap="round"/>
                    <circle cx="70" cy="70" r="54" fill="none" stroke="#82d5f3" strokeWidth="8" strokeDasharray="163 340" strokeLinecap="round"/>
                    <circle cx="70" cy="70" r="43" fill="none" stroke="#b9e8fb" strokeWidth="7" strokeDasharray="86 270" strokeLinecap="round"/>
                    <circle cx="70" cy="70" r="32" fill="none" stroke="#e8f4fb" strokeWidth="6" strokeDasharray="40 201" strokeLinecap="round"/>
                  </svg>
                  <div className="z-10 text-center"><strong className="block text-2xl">{toPersianDigits(totals.accounts)}</strong><span className="text-[11px] text-[#b7cbdc]">حساب</span></div>
                </div>
                <div className="absolute right-[18px] top-[108px] space-y-[18px] text-[14px]">
                  <p className="text-[#9fd8f5]">● بانک و صندوق <b className="mr-2">۴۸٪</b></p>
                  <p className="text-[#c6eafe]">● دریافتنی‌ها <b className="mr-2">۳۲٪</b></p>
                  <p>● پرداختنی‌ها <b className="mr-2">۲۰٪</b></p>
                </div>
              </section>
              <section dir="rtl" className="relative h-[262px] rounded-[20px] border border-white/10 bg-gradient-to-b from-[#233b50ed] to-[#112434f5] p-4 shadow-xl backdrop-blur-md">
                <h3 className="absolute right-[18px] top-[14px] text-[21px] font-semibold leading-[31px]">روند فروش و خرید</h3>
                <p className="absolute right-[18px] top-[45px] text-[13px] leading-[19px] text-[#b7cbdc]">گردش مالی ماهانه · ۱۲ ماه اخیر</p>
                <button onClick={() => onNavigate('reports')} className="absolute left-[18px] top-[22px] text-xs text-[#9fd8f5]">گزارش کامل ←</button>
                <div className="absolute left-[27px] top-[89px] grid h-[121px] w-[434px] grid-cols-12 gap-[22px] border-b border-[#7498b357]">
                  {monthBars.map((h,i)=><div key={i} className="relative h-[121px] w-4 rounded-[8px] bg-white/[.055]">
                    <div className={`absolute bottom-0 left-0 w-4 rounded-[8px] ${i===2?'bg-gradient-to-b from-[#b6eeff] to-[#4aa6d7]':'bg-gradient-to-b from-[#f4fbff] to-[#94b2c9]'}`} style={{height:`${h}px`}}/>
                  </div>)}
                </div>
                <div className="absolute left-[27px] top-[225px] grid w-[434px] grid-cols-12 gap-[22px] text-center text-[10px] text-[#b7cbdc]">{['مهر','آبا','آذر','دی','بهم','اسف','فرو','ارد','خرد','تیر','مرد','شهر'].map(x=><span key={x} className="w-4 -translate-x-[10px] whitespace-nowrap">{x}</span>)}</div>
              </section>
            </div>
          </main>

          <aside dir="rtl" className="col-start-1 space-y-4 lg:absolute lg:left-[1002px] lg:top-[106px] lg:w-[413px] lg:space-y-[15px]">
            <section className="hidden h-[422px] min-h-0 rounded-[23px] border border-white/10 bg-gradient-to-b from-[#233b50ed] to-[#102432f5] p-4 shadow-2xl backdrop-blur-md xl:block">
              <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">خلاصه مالی</h2><span className="text-[10px] text-[#9fc3d9]">به‌روزرسانی زنده</span></div>
              <div className="grid grid-cols-2 gap-3">
                <Metric title="مانده نقد و بانک" value={moneyShort(totals.cash)} foot="تومان · مانده قابل استفاده" kind="line"/>
                <Metric title="اسناد معوق" value={toPersianDigits(overdueCount)} foot="در انتظار بررسی" kind="sticks"/>
                <Metric title="فروش ماه جاری" value={moneyShort(totals.sales)} foot="عملکرد دوره جاری" kind="line"/>
                <Metric title="نسبت وصول مطالبات" value="۹۱٪" foot="از مطالبات سررسیدشده" kind="gauge"/>
              </div>
            </section>
            <section className="min-h-[169px] rounded-[20px] border border-white/10 bg-gradient-to-b from-[#233b50ed] to-[#112434f5] px-4 py-3.5 shadow-xl backdrop-blur-md">
              <div className="flex items-center justify-between text-[11px] text-[#b7cbdc]"><span>در انتظار تأیید · سند {toPersianDigits(pendingVouchers[0]?.voucherNumber || 712)}</span><span className="grid h-8 w-8 place-items-center rounded-full bg-[#b7e7fa] font-bold text-[#102130]">{(activeOperator?.fullName || 'م').slice(0,1)}</span></div>
              <button onClick={() => onNavigate('vouchers', undefined, 'voucher-list')} className="mt-1 block w-full text-right hover:text-[#b7e7fa]"><span className="block text-base font-bold">سند دریافت وجه شماره {toPersianDigits(pendingVouchers[0]?.voucherNumber || 712)}</span><span className="mt-1 block text-[11px] text-[#b7cbdc]">مسئول مالی · امروز</span></button>
              <div className="mt-3 flex items-center justify-between text-[10px] text-[#b7cbdc]"><span>مرحله ۳ از ۴</span><span>{toPersianDigits(pendingVouchers.length)} سند در صف بررسی</span></div>
              <div className="mt-2 grid grid-cols-4 gap-1.5"><span className="h-3 rounded-full bg-[#344e61]"/><span className="h-3 rounded-full bg-[#9be4ff]"/><span className="h-3 rounded-full bg-[#70b8d8]"/><span className="h-3 rounded-full bg-[#70b8d8]"/></div>
            </section>
            <section className="h-[244px] rounded-[20px] border border-white/10 bg-gradient-to-b from-[#233b50ed] to-[#112434f5] p-4 shadow-xl backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">فعالیت‌های اخیر</h2><button onClick={() => onNavigate('audit')} className="text-[10px] text-[#9fd8f5]">همه</button></div>
              <div className="divide-y divide-white/10">{recentItems.map(({title,detail,icon:Icon,action})=><button key={title} onClick={action} className="flex w-full items-center gap-3 py-3 text-right hover:bg-white/[.04]"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#b7e7fa] text-[#102130]"><Icon size={16}/></span><span className="min-w-0 flex-1"><strong className="block text-xs">{title}</strong><span className="mt-1 block text-[10px] text-[#b7cbdc]">{detail}</span></span><ChevronDown size={14} className="-rotate-90 text-[#8fa6b9]"/></button>)}</div>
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
        <button onClick={onSwitchToClassic} className="fixed bottom-4 left-4 z-50 hidden rounded-full border border-white/15 bg-[#102638e8] px-4 py-2 text-[11px] text-[#c7d9e6] shadow-lg md:block">داشبورد پیشرفته</button>
      </div>
    </section>
  );
};

const Metric: React.FC<{title:string;value:string;foot:string;kind:'line'|'sticks'|'gauge'}> = ({title,value,foot,kind}) => (
  <div className="relative h-[164px] min-h-0 overflow-hidden rounded-[16px] border border-[#7498b329] bg-gradient-to-b from-[#30475af2] to-[#172a3b]">
    <div className="absolute right-[11px] top-[9px] text-[13px] leading-[19px] text-[#b7cbdc]">{title}</div>
    <div className="absolute right-[14px] top-[35px] text-[26px] font-semibold leading-[38px] tracking-tight">{value}</div>
    <div className="absolute left-[11px] top-[72px] flex h-[21px] w-[calc(100%-22px)] items-center justify-center rounded-[8px] bg-[#395368bd] px-1 text-[10px] leading-[15px] text-[#b7e7fa]">{foot}</div>
    <div className="absolute left-[16px] top-[101px] h-[57px] w-[calc(100%-32px)] overflow-hidden">
      {kind==='line' && <svg viewBox="0 0 150 57" className="h-full w-full" preserveAspectRatio="none"><path d="M1 51 C17 45 24 39 38 41 S59 21 76 29 S105 9 123 17 S139 8 149 3" fill="none" stroke="#8bdcf7" strokeWidth="2.5" strokeLinecap="round"/></svg>}
      {kind==='sticks' && <div className="flex h-full items-end justify-between px-1">{[70,90,58,48,100,66,84,52,76,61,92].map((h,i)=><span key={i} className={`w-[5px] rounded-full ${i===4?'bg-[#8bdcf7]':'bg-[#d5e9f4]'}`} style={{height:`${h}%`}}/>)}</div>}
      {kind==='gauge' && <svg viewBox="0 0 156 71" className="h-full w-full" preserveAspectRatio="none"><path d="M5 67 A73 73 0 0 1 151 67" fill="none" stroke="#314c61" strokeWidth="8" strokeLinecap="round"/><path d="M5 67 A73 73 0 0 1 143 42" fill="none" stroke="#8bdcf7" strokeWidth="8" strokeLinecap="round"/></svg>}
    </div>
  </div>
);