type P = { size?: number; className?: string };
const s = (size = 20) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true });

export const SearchIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const CartIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2.5 3h2.6l2.3 11.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L21.5 7H6" /></svg>
);
export const PinIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);
export const TruckIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M2 6h11v10H2zM13 10h4l4 4v2h-8" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg>
);
export const BoxIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="m21 8-9-5-9 5 9 5 9-5Z" /><path d="M3 8v8l9 5 9-5V8M12 13v8" /></svg>
);
export const MenuIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const CloseIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const PhoneIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 7 7L16 14l5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z" /></svg>
);
export const ArrowIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const ChevronIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="m9 6 6 6-6 6" /></svg>
);
export const CheckIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
export const HeartIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M12 20s-7.5-4.6-9.2-9.4A4.9 4.9 0 0 1 12 6a4.9 4.9 0 0 1 9.2 4.6C19.5 15.4 12 20 12 20Z" /></svg>
);
export const ClockIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const CashIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6 9v.01M18 15v.01" /></svg>
);
export const CardIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="M2.5 10h19M6.5 15h4" /></svg>
);
export const ScissorsIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M8.1 8.1 20 20M8.1 15.9 20 4" /></svg>
);
export const StoreIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M3 9.5 4.5 4h15L21 9.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z" /><path d="M5 12v8h14v-8M10 20v-5h4v5" /></svg>
);
export const UserIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
);
export const InstagramIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5v.01" /></svg>
);
export const PawIcon = ({ size = 20, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <ellipse cx="6" cy="10" rx="2.2" ry="2.8" /><ellipse cx="10" cy="6" rx="2.2" ry="2.8" /><ellipse cx="14.5" cy="6" rx="2.2" ry="2.8" /><ellipse cx="18.5" cy="10" rx="2.2" ry="2.8" />
    <path d="M12.2 11.5c-2.8 0-5.7 3.4-5.7 5.9 0 1.7 1.3 2.6 2.9 2.6 1.1 0 1.9-.6 2.8-.6s1.7.6 2.8.6c1.6 0 2.9-.9 2.9-2.6 0-2.5-2.9-5.9-5.7-5.9Z" />
  </svg>
);
export const ChevronDownIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="m6 9 6 6 6-6" /></svg>
);
export const LeafIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15Z" /><path d="M5 19 13 11" /></svg>
);
export const ShieldIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M12 3 4.5 6v6c0 4.4 3.2 7.9 7.5 9 4.3-1.1 7.5-4.6 7.5-9V6L12 3Z" /><path d="m8.8 12 2.2 2.2 4.2-4.4" /></svg>
);
export const SparkleIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.4 2.4M15.3 15.3l2.4 2.4M6.3 17.7l2.4-2.4M15.3 8.7l2.4-2.4" /></svg>
);
export const CalendarIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
);
export const DropletIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11Z" /></svg>
);
export const TagIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M3 12V4h8l9 9-8 8-9-9Z" /><circle cx="7.5" cy="8.5" r="1.3" /></svg>
);
export const StarIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z" /></svg>
);
export const FilterIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M4 6h16M7 12h10M10 18h4" /></svg>
);
export const DogIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M10 5.5 7.5 4 4 6l1 5 2-.5M14 5.5 16.5 4 20 6l-1 5-2-.5" /><path d="M7 10.5c0 5 2 8.5 5 8.5s5-3.5 5-8.5c0-2.8-2.2-5-5-5s-5 2.2-5 5Z" /><path d="M10.5 15.5h3M12 15.5v1.5" /><circle cx="10" cy="11.5" r=".6" fill="currentColor" /><circle cx="14" cy="11.5" r=".6" fill="currentColor" /></svg>
);
export const CatIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M5 4v7c0 4.4 3.1 8 7 8s7-3.6 7-8V4l-4 3.5a8 8 0 0 0-6 0L5 4Z" /><path d="M10.5 15h3l-1.5 1.5-1.5-1.5ZM3 14l4 .5M3 17l4-1M21 14l-4 .5M21 17l-4-1" /><circle cx="9.5" cy="11.5" r=".6" fill="currentColor" /><circle cx="14.5" cy="11.5" r=".6" fill="currentColor" /></svg>
);
export const BathIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-2ZM6 12V6a2 2 0 0 1 3.7-1M7 19l-1 2M17 19l1 2" /></svg>
);
export const PauseIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M9 5v14M15 5v14" /></svg>
);
export const PlayIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M7 4.5v15l12-7.5-12-7.5Z" /></svg>
);
export const HomeIcon = ({ size, className }: P) => (
  <svg {...s(size)} className={className}><path d="M3.5 10.5 12 4l8.5 6.5" /><path d="M5.5 9v10.5h13V9" /><path d="M10 19.5v-5h4v5" /></svg>
);
