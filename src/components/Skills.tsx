import { useState } from 'react';
import { skills } from '../content';
import { useLang } from '../i18n';
import { logoUrl } from '../techLogos';
import { Heading, Page } from './ui';

function Skill({ name }: { name: string }) {
  const [logo, setLogo] = useState(logoUrl(name));

  return (
    <li className="inline-flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1 text-[13px] transition-colors hover:border-ink/40">
      {logo && (
        <img
          src={logo}
          alt=""
          aria-hidden="true"
          loading="lazy"
          onError={() => setLogo(null)} // no logo with that name: show text only
          className="size-3.5 shrink-0"
        />
      )}
      {name}
    </li>
  );
}

export function Skills() {
  const { t, tr } = useLang();

  return (
    <Page id="skills">
      <Heading index="02" title={t('skills')} />
      <dl className="divide-y divide-line">
        {skills.map((group) => (
          <div key={tr(group.group)} className="grid gap-2 py-3 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="pt-1 text-sm font-medium">{tr(group.group)}</dt>
            <dd>
              <ul className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <Skill key={item} name={item} />
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Page>
  );
}
