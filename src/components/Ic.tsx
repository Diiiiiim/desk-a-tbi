/**
 * Ic — icônes en trait fin (Lucide) à la place des emojis dans l'interface.
 * Taille par défaut : 1.1em (suit la taille du texte), couleur : celle du texte.
 */
import {
  ArrowLeft, ArrowRight, Cake, Calendar, CalendarDays, Camera, Check, Circle, Clock, Cloud,
  CloudFog, CloudLightning, CloudRain, CloudSun, Copy, Delete, Droplets, Eye, EyeOff, GraduationCap,
  Hand, House, Info, Image as ImageIcon, KeyRound, Link2, Loader, Lock, MapPin, MessageCircle, Moon, Music,
  PartyPopper, Palette, Pause, Pencil, Pin, Play, Plus, Pointer, Puzzle, RefreshCw, Repeat, Save,
  School, Search, Settings, Snowflake, Sparkles, Sun, Sunrise, Thermometer, Trash2, TriangleAlert,
  User, Users, UtensilsCrossed, Volume1, Volume2, Wind, Wrench, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const ICONS: Record<string, LucideIcon> = {
  check: Check, x: X, loader: Loader, refresh: RefreshCw, home: House, calendar: Calendar,
  calendardays: CalendarDays, lock: Lock, key: KeyRound, delete: Delete, clock: Clock, pin: Pin,
  users: Users, user: User, graduation: GraduationCap, school: School, sunrise: Sunrise, sun: Sun,
  moon: Moon, palette: Palette, camera: Camera, plus: Plus, pencil: Pencil, trash: Trash2,
  circle: Circle, alert: TriangleAlert, repeat: Repeat, image: ImageIcon, copy: Copy, music: Music,
  link: Link2, utensils: UtensilsCrossed, save: Save, settings: Settings, cloudsun: CloudSun,
  search: Search, mappin: MapPin, puzzle: Puzzle, cake: Cake, party: PartyPopper,
  message: MessageCircle, sparkles: Sparkles, pause: Pause, play: Play, hand: Hand, wrench: Wrench,
  volume2: Volume2, volume1: Volume1, cloud: Cloud, cloudfog: CloudFog, cloudrain: CloudRain,
  snowflake: Snowflake, cloudlightning: CloudLightning, thermometer: Thermometer, wind: Wind,
  droplets: Droplets, pointer: Pointer, eyeoff: EyeOff, eye: Eye, arrowleft: ArrowLeft,
  arrowright: ArrowRight, info: Info,
};

interface IcProps {
  n: string;
  size?: number | string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}

export default function Ic({ n, size = "1.1em", strokeWidth = 2, style }: IcProps) {
  const Icon = ICONS[n];
  if (!Icon) return null;
  return (
    <Icon
      size={size}
      strokeWidth={strokeWidth}
      aria-hidden="true"
      style={{ display: "inline-block", verticalAlign: "-0.17em", flexShrink: 0, ...style }}
    />
  );
}

/** Message de statut dont le premier caractère est un marqueur (succès / erreur) → icône + texte */
export function MsgText({ text }: { text: string }) {
  const m = text.match(/^(✅|❌|⚠️|🗑️|▶️|⏸️)\s*/);
  if (!m) return <>{text}</>;
  const n = ({ "✅": "check", "❌": "x", "⚠️": "alert", "🗑️": "trash", "▶️": "play", "⏸️": "pause" } as Record<string, string>)[m[1]] ?? "check";
  return (
    <>
      <Ic n={n} /> {text.slice(m[0].length)}
    </>
  );
}
