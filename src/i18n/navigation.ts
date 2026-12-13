import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

/** Типизированные Link и redirect, знающие про переведённые пути */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
