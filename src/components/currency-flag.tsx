import ae from 'flag-icons/flags/1x1/ae.svg';
import au from 'flag-icons/flags/1x1/au.svg';
import br from 'flag-icons/flags/1x1/br.svg';
import ca from 'flag-icons/flags/1x1/ca.svg';
import ch from 'flag-icons/flags/1x1/ch.svg';
import cnFlag from 'flag-icons/flags/1x1/cn.svg';
import cz from 'flag-icons/flags/1x1/cz.svg';
import dk from 'flag-icons/flags/1x1/dk.svg';
import eu from 'flag-icons/flags/1x1/eu.svg';
import gb from 'flag-icons/flags/1x1/gb.svg';
import hk from 'flag-icons/flags/1x1/hk.svg';
import hu from 'flag-icons/flags/1x1/hu.svg';
import id from 'flag-icons/flags/1x1/id.svg';
import il from 'flag-icons/flags/1x1/il.svg';
import inFlag from 'flag-icons/flags/1x1/in.svg';
import isFlag from 'flag-icons/flags/1x1/is.svg';
import jp from 'flag-icons/flags/1x1/jp.svg';
import kr from 'flag-icons/flags/1x1/kr.svg';
import mo from 'flag-icons/flags/1x1/mo.svg';
import mx from 'flag-icons/flags/1x1/mx.svg';
import my from 'flag-icons/flags/1x1/my.svg';
import no from 'flag-icons/flags/1x1/no.svg';
import nz from 'flag-icons/flags/1x1/nz.svg';
import ph from 'flag-icons/flags/1x1/ph.svg';
import pl from 'flag-icons/flags/1x1/pl.svg';
import ro from 'flag-icons/flags/1x1/ro.svg';
import ru from 'flag-icons/flags/1x1/ru.svg';
import sa from 'flag-icons/flags/1x1/sa.svg';
import se from 'flag-icons/flags/1x1/se.svg';
import sg from 'flag-icons/flags/1x1/sg.svg';
import th from 'flag-icons/flags/1x1/th.svg';
import tr from 'flag-icons/flags/1x1/tr.svg';
import tw from 'flag-icons/flags/1x1/tw.svg';
import us from 'flag-icons/flags/1x1/us.svg';
import vn from 'flag-icons/flags/1x1/vn.svg';
import za from 'flag-icons/flags/1x1/za.svg';
import { cn } from '@/lib/utils';

const FLAG_ASSETS: Record<string, string> = {
  ae,
  au,
  br,
  ca,
  ch,
  cn: cnFlag,
  cz,
  dk,
  eu,
  gb,
  hk,
  hu,
  id,
  il,
  in: inFlag,
  is: isFlag,
  jp,
  kr,
  mo,
  mx,
  my,
  no,
  nz,
  ph,
  pl,
  ro,
  ru,
  sa,
  se,
  sg,
  th,
  tr,
  tw,
  us,
  vn,
  za,
};

interface CurrencyFlagProps {
  flagCode: string;
  code: string;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md', string> = {
  xs: 'h-4 w-4',
  sm: 'h-5 w-5',
  md: 'h-7 w-7',
};

export function CurrencyFlag({ flagCode, code, size = 'md', className }: CurrencyFlagProps) {
  const src = FLAG_ASSETS[flagCode.toLowerCase()];
  if (!src) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[10px] font-bold text-[var(--ink-secondary)] ring-1 ring-black/10',
          SIZE_CLASSES[size],
          className,
        )}
      >
        {code.slice(0, 2)}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn(
        'shrink-0 rounded-full object-cover ring-1 ring-black/10 select-none',
        SIZE_CLASSES[size],
        className,
      )}
    />
  );
}
