import Link from "next/link";
import { Droplets } from "lucide-react";

interface BrandLogoProps {
  href?: string;
  light?: boolean;
}

export function BrandLogo({ href = "/", light = false }: BrandLogoProps) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <span className="flex size-9 items-center justify-center rounded-xl bg-rose-700 text-white shadow-sm transition-transform group-hover:scale-105">
        <Droplets className="size-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`text-lg font-bold tracking-tight ${
            light ? "text-white" : "text-slate-900"
          }`}
        >
          Crimson<span className="text-rose-600">Pulse</span>
        </span>
        <span
          className={`text-[10px] font-medium tracking-wider uppercase ${
            light ? "text-slate-400" : "text-slate-500"
          }`}
        >
          Blood Network
        </span>
      </span>
    </Link>
  );
}
