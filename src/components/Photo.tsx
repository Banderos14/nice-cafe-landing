import type { ImgHTMLAttributes } from 'react';
import photos from '../data/photos.json';

export type PhotoName = keyof typeof photos;

/** Width of the frame per media query, first match wins; the last entry has no query. */
type Frame = [media: string | null, width: string][];

const url = (name: PhotoName, width: number) => `${import.meta.env.BASE_URL}photos/${name}-${width}.webp`;

export const photoSet = (name: PhotoName) => photos[name].widths.map((width) => `${url(name, width)} ${width}w`).join(', ');

interface PhotoProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'sizes' | 'width' | 'height'> {
  name: PhotoName;
  /** The frame's width, or a ready `sizes` value. */
  frame: Frame | string;
  /** Width ÷ height of the frame. A wider photo is cropped at the sides, so it needs more pixels. */
  aspect?: number;
}

/** A photo that lets the browser pick a file no larger than the screen needs. */
export function Photo({ name, frame, aspect, loading = 'lazy', alt = '', ...rest }: PhotoProps) {
  const { width, height, widths } = photos[name];
  const crop = aspect ? Math.max(width / height / aspect, 1) : 1;
  const cropped = (value: string) => (crop > 1 ? `calc(${value} * ${crop.toFixed(2)})` : value);
  const sizes =
    typeof frame === 'string' ? frame : frame.map(([media, value]) => `${media ? `${media} ` : ''}${cropped(value)}`).join(', ');

  return (
    <img
      loading={loading}
      decoding="async"
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      srcSet={photoSet(name)}
      src={url(name, widths[Math.floor(widths.length / 2)])}
      {...rest}
    />
  );
}
