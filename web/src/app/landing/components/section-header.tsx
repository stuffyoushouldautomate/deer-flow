// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

export function SectionHeader({
  anchor,
  title,
  description,
}: {
  anchor?: string;
  title: React.ReactNode;
  description: React.ReactNode;
}) {
  return (
    <>
      {anchor && <a id={anchor} className="absolute -top-20" />}
      <div className="mb-12 flex flex-col items-center justify-center gap-4 md:mb-16">
        <h2 className="text-center text-3xl font-serif font-light tracking-tight md:text-4xl lg:text-5xl">
          {title}
        </h2>
        <p className="text-muted-foreground text-center text-base leading-relaxed md:text-lg max-w-2xl">
          {description}
        </p>
      </div>
    </>
  );
}
