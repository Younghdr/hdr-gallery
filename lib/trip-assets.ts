export function tripAssetUrl(src: string, basePath: string): string {
  return src.startsWith("http") ? src : `${basePath}${src}`;
}
