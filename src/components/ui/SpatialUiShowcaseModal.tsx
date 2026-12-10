import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Box,
  Check,
  Compass,
  Eye,
  Layers,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  MODAL_BACKDROP_TRANSITION,
  MODAL_DIALOG_ANIMATE,
  MODAL_DIALOG_EXIT,
  MODAL_DIALOG_INITIAL,
  MODAL_SPRING_TRANSITION,
} from '../../lib/modalMotion';
import { shouldDismissOnFling } from '../../lib/uxMotionPrinciples';
import { AnimatedMetricValue } from './AnimatedMetricValue';

export type SpatialUiConceptId =
  | 'visionos_optical_glass'
  | 'z_axis_depth_cockpit'
  | 'orbital_command_hub'
  | 'daylight_ceramic_tactile';

export interface SpatialUiConceptSpec {
  id: SpatialUiConceptId;
  title: string;
  subtitle: string;
  badge: string;
  philosophy: string;
  keyPrinciples: string[];
  materialTokens: {
    backdropBlurPx: number;
    specularRim: string;
    perspectivePx: number;
    wingAngleDeg: number;
    surfaceBg: string;
    accentColor: string;
    themeMode: 'dark' | 'light';
    palette: 'obsidian_black' | 'indigo_slate' | 'warm_paper' | 'silver_frost';
    glassDepth: 'crystal' | 'soft' | 'solid';
  };
}

export const SPATIAL_UI_CONCEPTS: SpatialUiConceptSpec[] = [
  {
    id: 'visionos_optical_glass',
    title: '۱. شیشه اپتیکال چندلایه (VisionOS Optical Glass)',
    subtitle: 'پنل‌های شیشه‌ای نیمه‌شفاف با شکست نور محیطی، حاشیه براق 1px و داک عمودی معلق',
    badge: 'محبوب‌ترین برای داشبورد مالی',
    philosophy:
      'در این الگو، کارت‌های مالی به‌جای جعبه‌های تخت، صفحات شیشه‌ای مات (Frosted Quartz) هستند که نور محیط را از پشت عبور می‌دهند و با تغییر زاویه دید یا حرکت نشانگر، درخشش لبه‌ها (Specular Rim) واکنش نشان می‌دهد.',
    keyPrinciples: [
      'داک عمودی کپسولی معلق در حاشیه راست بدون اشغال تمام ارتفاع صفحه',
      'لبه‌های نورانی ۱ پیکسلی (Specular Highlights) با گرادیان زاویه‌دار',
      'سایه‌های حجمی عمیق (Ambient Occlusion) برای تفکیک لایه کارت‌ها از پس‌زمینه',
    ],
    materialTokens: {
      backdropBlurPx: 32,
      specularRim: '1px solid rgba(255, 255, 255, 0.28)',
      perspectivePx: 1400,
      wingAngleDeg: 6,
      surfaceBg: 'rgba(18, 24, 38, 0.64)',
      accentColor: '#38BDF8',
      themeMode: 'dark',
      palette: 'indigo_slate',
      glassDepth: 'crystal',
    },
  },
  {
    id: 'z_axis_depth_cockpit',
    title: '۲. کابین چندلایه محور Z (Z-Axis Depth Workspace)',
    subtitle: 'سند فعال در فاصله کانونی Z=0 و پنل‌های انبار و خزانه با زاویه ۱۲ درجه در بال‌های کناری',
    badge: 'بهینه برای ثبت سریع سند و فاکتور',
    philosophy:
      'به‌جای باز کردن تب‌های متعدد، فضای کار روی محور عمق (Z-Axis) چیده می‌شود: فرم ثبت سند یا فاکتور در مرکز و نزدیک‌ترین لایه قرار دارد و کارت‌های موجودی انبار و رادار نقدینگی با زاویه ملایم ۱۲ درجه در چپ و راست شناورند.',
    keyPrinciples: [
      'تفکیک لایه کانونی (Z = 0) از لایه‌های پشتیبان (Z = -60px) با تاری عمق میدان ملایم',
      'چرخش پرسپکتیو ۳ بعدی بال‌های کناری به سمت مرکز دید کاربر (Ergonomic inward cant)',
      'جابه‌جایی آنی بین لایه‌ها با کلیک روی هر پنل کناری (Shared Z-Focus)',
    ],
    materialTokens: {
      backdropBlurPx: 24,
      specularRim: '1px solid rgba(99, 102, 241, 0.35)',
      perspectivePx: 1100,
      wingAngleDeg: 13,
      surfaceBg: 'rgba(10, 14, 23, 0.82)',
      accentColor: '#6366F1',
      themeMode: 'dark',
      palette: 'obsidian_black',
      glassDepth: 'crystal',
    },
  },
  {
    id: 'orbital_command_hub',
    title: '۳. مرکز فرماندهی مداری (Orbital Liquidity Nucleus)',
    subtitle: 'هسته مرکزی نقدینگی در کانون تصویر و چیدمان کمانی کارت‌های کارتابل، انبارها و همگام‌سازی در اطراف',
    badge: 'ویژه پایش مدیریتی و خزانه‌داری',
    philosophy:
      'مهم‌ترین شاخص سامانه (خالص نقدینگی و تراز روز) به‌صورت یک هسته حجمی در مرکز میدان دید قرار می‌گیرد و ۶ ماژول عملیاتی (کارتابل تأیید، چک‌های سررسید، انبارها و شبکه همگام‌سازی) در یک کمان ارگونومیک دور آن می‌چرخند.',
    keyPrinciples: [
      'تمرکز دید (Focal Anchor) روی هسته نقدینگی با هاله نوری واکنش‌گرا به وضعیت تراز',
      'چیدمان شعاعی متقارن برای کاهش مسافت حرکت چشم و ماوس (قانون فیتس در فضای ۳ بعدی)',
      'نوار ابزار شناور پایینی (Spatial Action Bar) برای عملیات فوری بدون پرش صفحه',
    ],
    materialTokens: {
      backdropBlurPx: 28,
      specularRim: '1px solid rgba(245, 158, 11, 0.32)',
      perspectivePx: 1250,
      wingAngleDeg: 10,
      surfaceBg: 'rgba(15, 23, 42, 0.75)',
      accentColor: '#F59E0B',
      themeMode: 'dark',
      palette: 'obsidian_black',
      glassDepth: 'crystal',
    },
  },
  {
    id: 'daylight_ceramic_tactile',
    title: '۴. سرامیک و اکریلیک روزتاب (Daylight Tactile Ceramic)',
    subtitle: 'صفحات مات سرامیکی و اکریلیک روشن با سایه‌های نرم جهت‌دار استودیویی و کنتراست فوق‌العاده اعداد',
    badge: 'ایده‌آل برای محیط‌های پرنور اداری',
    philosophy:
      'Spatial UI فقط مخصوص تم‌های تیره نیست؛ در این معماری، لایه‌ها از جنس سرامیک گرم و اکریلیک تراش‌خورده هستند که با اختلاف ارتفاع فیزیکی (Elevation Steps) و سایه‌های نرم طبیعی از سطح میز کار جدا می‌شوند.',
    keyPrinciples: [
      'سطوح چندپله‌ای (Multi-tiered Alabaster Planes) با حاشیه‌های پخ‌خورده نورانی',
      'کنتراست بالای ارقام حسابداری روی پس‌زمینه کاغذی-سرامیکی بدون خستگی چشم در طولانی‌مدت',
      'واکنش فشاری ملموس (Tactile Press Elevation) هنگام کلیک روی ردیف‌های جدول',
    ],
    materialTokens: {
      backdropBlurPx: 20,
      specularRim: '1px solid rgba(15, 23, 42, 0.10)',
      perspectivePx: 1500,
      wingAngleDeg: 5,
      surfaceBg: 'rgba(255, 255, 255, 0.88)',
      accentColor: '#0D9488',
      themeMode: 'light',
      palette: 'warm_paper',
      glassDepth: 'soft',
    },
  },
];

interface SpatialUiShowcaseModalProps {
  open: boolean;
  onClose: () => void;
  onApplySpatialConcept?: (concept: SpatialUiConceptSpec) => void;
}

export const SpatialUiShowcaseModal: React.FC<SpatialUiShowcaseModalProps> = ({
  open,
  onClose,
  onApplySpatialConcept,
}) => {
  const [selectedId, setSelectedId] = useState<SpatialUiConceptId>('visionos_optical_glass');
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zElevation, setZElevation] = useState<number>(28);
  const [appliedConceptId, setAppliedConceptId] = useState<SpatialUiConceptId | null>(null);
  const [demoBalance, setDemoBalance] = useState<number>(1487500000);
  const [focusedWing, setFocusedWing] = useState<'left' | 'center' | 'right'>('center');

  if (!open || typeof document === 'undefined') return null;

  const activeConcept =
    SPATIAL_UI_CONCEPTS.find((c) => c.id === selectedId) ?? SPATIAL_UI_CONCEPTS[0];

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 .. 1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1 .. 1
    setTilt({
      x: Number((-ny * 6.5).toFixed(2)),
      y: Number((nx * 8.5).toFixed(2)),
    });
  };

  const handleApplyToApp = (concept: SpatialUiConceptSpec) => {
    setAppliedConceptId(concept.id);
    const root = document.documentElement;
    root.style.setProperty('--lg-blur', `${concept.materialTokens.backdropBlurPx}px`);
    root.style.setProperty('--lg-rim-shine', '1.4');
    root.dataset.spatialConcept = concept.id;
    onApplySpatialConcept?.(concept);
  };

  const isLightStage = activeConcept.materialTokens.themeMode === 'light';

  return createPortal(
    <AnimatePresence>
      <div
        dir="rtl"
        className="fixed inset-0 z-[140] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={MODAL_BACKDROP_TRANSITION}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-md"
        />

        <motion.div
          initial={MODAL_DIALOG_INITIAL}
          animate={MODAL_DIALOG_ANIMATE}
          exit={MODAL_DIALOG_EXIT}
          transition={MODAL_SPRING_TRANSITION}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0.08, bottom: 0.28 }}
          onDragEnd={(_e, info) => {
            if (shouldDismissOnFling(info, 'y', 1)) {
              onClose();
            }
          }}
          className="relative z-10 w-full max-w-5xl rounded-3xl border border-slate-200/80 dark:border-white/15 bg-white/95 dark:bg-[#0B101B]/95 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200/70 dark:border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                <Box className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight truncate">
                  گالری و شبیه‌ساز زنده رابط کاربری فضایی (Spatial UI Architecture)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  ۴ الگوی طراحی فضایی سه‌بعدی با قابلیت تعامل زنده با ماوس، تنظیم عمق Z و اعمال مستقیم روی سامانه
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl border border-slate-200/80 dark:border-white/10 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              aria-label="بستن گالری Spatial UI"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Concept Selector Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 px-5 pt-4">
            {SPATIAL_UI_CONCEPTS.map((concept) => {
              const isSelected = concept.id === selectedId;
              const isApplied = concept.id === appliedConceptId;
              return (
                <button
                  key={concept.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(concept.id);
                    setFocusedWing('center');
                  }}
                  className={`text-right p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/15 shadow-sm'
                      : 'border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] hover:bg-slate-100/80 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
                      {concept.badge}
                    </span>
                    {isApplied && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        <Check className="w-3 h-3" />
                        فعال
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                    {concept.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live 3D Spatial Viewport Stage */}
          <div className="p-5 space-y-4">
            <div
              onPointerMove={handleStagePointerMove}
              onPointerLeave={() => setTilt({ x: 0, y: 0 })}
              style={{
                perspective: `${activeConcept.materialTokens.perspectivePx}px`,
              }}
              className={`relative rounded-3xl border overflow-hidden p-5 sm:p-7 transition-colors duration-300 select-none ${
                isLightStage
                  ? 'bg-gradient-to-br from-[#F6F3EC] via-[#EAE5D9] to-[#E2DDD0] border-slate-300/80 text-slate-900'
                  : 'bg-gradient-to-br from-[#070B14] via-[#0F172A] to-[#131C31] border-white/15 text-white'
              }`}
            >
              {/* Ambient Volumetric Light Orbs */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 right-1/4 w-72 h-72 rounded-full blur-3xl opacity-35 transition-all duration-500"
                style={{ background: activeConcept.materialTokens.accentColor }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 left-1/4 w-72 h-72 rounded-full blur-3xl opacity-25 transition-all duration-500"
                style={{
                  background:
                    activeConcept.id === 'orbital_command_hub' ? '#14B8A6' : '#6366F1',
                }}
              />

              {/* Interactive Controls Header inside Spatial Stage */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-current/10">
                <div className="flex items-center gap-2 text-xs">
                  <Compass className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="font-bold">پیش‌نمایش تعاملی ۳ بعدی:</span>
                  <span className="opacity-75">
                    ماوس یا انگشت خود را روی این صحنه حرکت دهید یا روی بال‌های چپ و راست کلیک کنید
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-xs">
                    <Layers className="w-3.5 h-3.5 opacity-75" />
                    <span>عمق لایه‌ها (Z-Depth):</span>
                    <input
                      type="range"
                      min={8}
                      max={56}
                      value={zElevation}
                      onChange={(e) => setZElevation(Number(e.target.value))}
                      className="w-24 accent-indigo-500 cursor-pointer"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDemoBalance((prev) =>
                        prev === 1487500000 ? 1942800000 : 1487500000
                      )
                    }
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/15 hover:bg-white/25 border border-current/15 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    شبیه‌سازی تراکنش زنده
                  </button>
                </div>
              </div>

              {/* 3D Spatial Canvas Container */}
              <motion.div
                animate={{
                  rotateX: tilt.x,
                  rotateY: tilt.y,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-h-[260px]"
              >
                {/* Right Spatial Wing (Inventory & Warehouses) */}
                <motion.div
                  onClick={() => setFocusedWing('right')}
                  animate={{
                    rotateY:
                      focusedWing === 'right'
                        ? 0
                        : -activeConcept.materialTokens.wingAngleDeg,
                    z: focusedWing === 'right' ? zElevation : -zElevation * 0.6,
                    scale: focusedWing === 'right' ? 1.02 : 0.96,
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                  style={{
                    background: activeConcept.materialTokens.surfaceBg,
                    border: activeConcept.materialTokens.specularRim,
                    backdropFilter: `blur(${activeConcept.materialTokens.backdropBlurPx}px)`,
                  }}
                  className="lg:col-span-3 rounded-2xl p-4 shadow-2xl cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="text-[11px] opacity-70 font-medium">
                      بال فضایی راست · موجودی انبارها
                    </div>
                    <div className="text-sm font-bold mt-1">تراز ۴ انبار فعال</div>
                  </div>

                  <div className="space-y-2.5 my-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="opacity-75">انبار مرکزی تهران</span>
                      <span className="font-mono font-bold tabular-nums">۹۴٪ ظرفیت</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-current/10 overflow-hidden">
                      <div className="h-full w-[94%] rounded-full bg-emerald-400" />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="opacity-75">انبار پخش غرب</span>
                      <span className="font-mono font-bold tabular-nums">۸۲٪ ظرفیت</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-current/10 overflow-hidden">
                      <div className="h-full w-[82%] rounded-full bg-sky-400" />
                    </div>
                  </div>

                  <div className="text-[11px] opacity-70">
                    کلیک برای آوردن به لایه کانونی (Z = 0)
                  </div>
                </motion.div>

                {/* Center Focal Plane (Z = +zElevation) */}
                <motion.div
                  onClick={() => setFocusedWing('center')}
                  animate={{
                    rotateY: 0,
                    z: focusedWing === 'center' ? zElevation * 1.15 : 0,
                    scale: focusedWing === 'center' ? 1.03 : 0.97,
                  }}
                  transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                  style={{
                    background: activeConcept.materialTokens.surfaceBg,
                    border: activeConcept.materialTokens.specularRim,
                    backdropFilter: `blur(${activeConcept.materialTokens.backdropBlurPx}px)`,
                  }}
                  className="lg:col-span-6 rounded-3xl p-5 shadow-2xl cursor-pointer flex flex-col justify-between relative overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs opacity-75">
                        صفحه کانونی (Z-Focus Plane) · هسته نقدینگی و دفتر کل
                      </span>
                      <h3 className="text-base font-extrabold mt-0.5">
                        خالص دارایی نقد و بانک‌ها
                      </h3>
                    </div>
                    <span
                      className="px-2.5 py-1 rounded-xl text-xs font-bold"
                      style={{
                        background: `${activeConcept.materialTokens.accentColor}25`,
                        color: activeConcept.materialTokens.accentColor,
                      }}
                    >
                      تراز دوبل برقرار
                    </span>
                  </div>

                  <div className="my-4 py-3 px-4 rounded-2xl bg-current/[0.06] border border-current/10 flex items-baseline justify-between gap-3">
                    <span className="text-xs opacity-75">مانده لحظه‌ای:</span>
                    <div className="text-xl sm:text-2xl font-black font-mono tabular-nums">
                      <AnimatedMetricValue
                        value={demoBalance.toLocaleString('fa-IR')}
                      />{' '}
                      <span className="text-xs font-normal opacity-75">ریال</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="p-2.5 rounded-xl bg-current/[0.05]">
                      <div className="text-[11px] opacity-70">اسناد تراز</div>
                      <div className="text-sm font-extrabold font-mono tabular-nums mt-0.5">
                        ۱,۲۴۸
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-current/[0.05]">
                      <div className="text-[11px] opacity-70">چک‌های وصولی</div>
                      <div className="text-sm font-extrabold font-mono tabular-nums mt-0.5 text-emerald-400">
                        ۹۸.۴٪
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-current/[0.05]">
                      <div className="text-[11px] opacity-70">همگام‌سازی شبکه</div>
                      <div className="text-sm font-extrabold font-mono tabular-nums mt-0.5 text-sky-400">
                        ۳ دستگاه
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Left Spatial Wing (Treasury Radar & Mesh Sync) */}
                <motion.div
                  onClick={() => setFocusedWing('left')}
                  animate={{
                    rotateY:
                      focusedWing === 'left'
                        ? 0
                        : activeConcept.materialTokens.wingAngleDeg,
                    z: focusedWing === 'left' ? zElevation : -zElevation * 0.6,
                    scale: focusedWing === 'left' ? 1.02 : 0.96,
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                  style={{
                    background: activeConcept.materialTokens.surfaceBg,
                    border: activeConcept.materialTokens.specularRim,
                    backdropFilter: `blur(${activeConcept.materialTokens.backdropBlurPx}px)`,
                  }}
                  className="lg:col-span-3 rounded-2xl p-4 shadow-2xl cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="text-[11px] opacity-70 font-medium">
                      بال فضایی چپ · رادار خزانه و ارز
                    </div>
                    <div className="text-sm font-bold mt-1">پایش تعهدات و نرخ‌ها</div>
                  </div>

                  <div className="space-y-2 my-3 text-xs">
                    <div className="flex items-center justify-between p-2 rounded-xl bg-current/[0.05]">
                      <span className="opacity-75">راس چک‌های دریافتنی</span>
                      <span className="font-mono font-bold tabular-nums">۱۴ روز</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-xl bg-current/[0.05]">
                      <span className="opacity-75">کارتابل منتظر تأیید</span>
                      <span className="font-mono font-bold tabular-nums text-amber-400">
                        ۳ سند
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] opacity-70">
                    کلیک برای آوردن به لایه کانونی (Z = 0)
                  </div>
                </motion.div>
              </motion.div>
            </div>

            {/* Concept Details & Live Application Bar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center p-4 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02]">
              <div className="lg:col-span-8 space-y-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                  <h4 className="text-sm font-extrabold">{activeConcept.title}</h4>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeConcept.philosophy}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-slate-500 dark:text-slate-400 pt-1">
                  {activeConcept.keyPrinciples.map((item, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1">
                      <span>•</span>
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => handleApplyToApp(activeConcept)}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {appliedConceptId === activeConcept.id ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>این معماری فضایی روی برنامه فعال شد</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" />
                      <span>اعمال این استایل Spatial UI روی کل برنامه</span>
                    </>
                  )}
                </button>
                <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <Sun className="w-3.5 h-3.5" />
                  <span>
                    تنظیم خودکار تاری شیشه ({activeConcept.materialTokens.backdropBlurPx}px) و درخشش لبه‌ها
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};
