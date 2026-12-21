import React from 'react';
import DocCardList from '@theme/DocCardList';
import { useActiveVersion } from '@docusaurus/plugin-content-docs/client';

/**
 * A grid of link cards in the same style as the category index pages
 * (they render through our DocCard). Each item: { to, title, text, icon }.
 * `icon` is a Material Symbols name listed in MATERIAL_ICONS.
 *
 * A `/docs/...` link points into the docs version being read (JSX props aren't
 * resolved per version the way Markdown file links are), so cards on a 1.x page
 * stay in 1.x.
 */
export default function LinkCards({ items }) {
  const version = useActiveVersion(undefined);
  const versioned = (to) =>
    version && to.startsWith('/docs/') ? `${version.path}/${to.slice('/docs/'.length)}` : to;

  return (
    <DocCardList
      items={items.map((item) => ({
        type: 'link',
        href: versioned(item.to),
        label: item.title,
        description: item.text,
        customProps: item.icon ? { icon: item.icon } : undefined,
      }))}
    />
  );
}
