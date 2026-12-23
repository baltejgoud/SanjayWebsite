import { to } from '../lib/url'

export function Crumbs({ trail, here }: { trail: { name: string; path: string }[]; here: string }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="crumbs">
        {trail.map((step) => (
          <li key={step.path}>
            <a href={to(step.path)}>{step.name}</a>
            <span aria-hidden="true">/</span>
          </li>
        ))}
        <li aria-current="page">{here}</li>
      </ol>
    </nav>
  )
}
