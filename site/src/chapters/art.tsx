import type { ReactNode } from 'react';
import { reveal } from './kit';

/**
 * The drawings that are not charts. All of them follow one set of rules: flat shapes, no outlines, no light or shade, and two colours,
 * one for what is there and the scene's own dim one for what is missing. A screen reader has the words instead.
 */
const Pic = ({ box, className, children }: { box: string; className: string; children: ReactNode }) => <svg className={className} viewBox={box} aria-hidden="true">{children}</svg>;

/** `a` is the thing, `b` the detail cut into it. */
const FOOD: Record<string, ReactNode> = {
  papaya: <><path className="a" d="M15.5 1.5c3 .6 4.6 4 4 8.5-.9 6.8-5.500 13-9.8 12.5-3.8-.5-5.9-5-4.7-10.5S11.5.7 15.500 1.500Z" /><path className="b" d="M14.600 5.500c1.500.3 2.100 2.200 1.700 4.500-.6 4-3.100 7.700-5.300 7.500-1.900-.2-2.700-2.700-2.100-5.700S12.500 5 14.600 5.500Z" /></>,
  cabbage: <><circle className="a" cx="12" cy="12.500" r="9.500" /><path className="line" d="M12 20V8M12 16l-4-3.500M12 16l4-3.500M12 12 9.500 9.500M12 12l2.500-2.500" /></>,
  saba: <path className="a" d="M4 2h3.400c.9 8 5.600 12.600 13.600 13.700 1.600.2 1.900 2.600.3 3.200C11.500 22.500 2.500 15.500 4 2Z" />,
  rice: <><path className="b" d="M4 11C5.500 5.500 8.500 3.500 12 3.500s6.500 2 8 7.500Z" /><path className="a" d="M2 11.500h20c0 5-3 8-6 9.200H8C5 19.500 2 16.500 2 11.500Z" /></>,
  beef: <><path className="a" d="M4 7c3-5 12-5.500 16-1 3.500 4 1.500 9-3 9.500-3 .3-3.500 5-8 5S1 13 4 7Z" /><circle className="b" cx="9" cy="12" r="2.800" /></>,
  chicken: <path className="a" d="M3 9.500C3 5 6.500 2 10.500 2.500S17.500 7 17 11q-.2 1.800-1 3.300l3.400 3.400a2 2 0 1 1-1.700 2.800 2 2 0 1 1-2.300-2.300l-2.600-2.300q-1.500.8-3.300.1C6 17 3 13.500 3 9.500Z" />,
  kasim: <><path className="a" d="M3 6.500C6 3 18 3 21 6.500v9C18 20 6 20 3 15.500Z" /><path className="line" d="M6.500 9.500c3.500-1.500 7.500-1.500 11 0" /></>,
  porkbones: <path className="a" d="M6.500 3a2.700 2.700 0 0 1 2.700 3.200l8.600 8.600A2.700 2.700 0 1 1 19.200 19a2.700 2.700 0 1 1-4.400-1.400L6.200 9A2.700 2.700 0 1 1 4.300 5 2.700 2.700 0 0 1 6.500 3Z" />,
  special: <><path className="a" d="M7 7.500 6.500 3.500h11L17 7.500c4 4.500 4.500 13-.5 14.200h-9C2.500 20.500 3 12 7 7.500Z" /><path className="line" d="M8 7.800h8" /></>,
};
export const Food = ({ id }: { id: string }) => FOOD[id] ? <Pic box="0 0 24 24" className="food">{FOOD[id]}</Pic> : null;

/** The place at the kerb where the jeepney would be. */
export const Stop = ({ children }: { children: ReactNode }) => (
  <svg {...reveal(1, 'pic clue-jeep')} viewBox="-2 -3 70 36" aria-hidden="true"><path className="kerb" d="M-1 30.300H67" />{children}</svg>
);
